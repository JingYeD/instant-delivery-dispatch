"""可复现场景生成：订单流、真实出餐、取消、骑手初始位置、拥堵快照（FR-02/FR-08）。

Q-005/Q-006 暂定口径：
- 五条独立随机流：orders / meal / travel / cancel / environment；
- 订单流：非齐次泊松（细化法），默认 24h 约 1000 单，含早/午/晚高峰倍率；
- 默认 60 名骑手、容量 3；起点由 environment 流抽样；
- 真实出餐 = created_at + max(min, Normal(mean,sigma))；预测用“出餐时长×(1+ε)”；
- 取消只在待派状态生效（简化，见 Q-007）；拥堵为环境流生成的冻结快照，只降速不加速。
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import dataclass

from dispatch.domain.models import Order, RiderSpec
from dispatch.domain.network import CongestionSnapshot, RoadNetwork, generate_grid_network
from dispatch.simulation.rng import SeedSet, TravelNoiseStream

DEFAULT_PEAK_WINDOWS: tuple[tuple[float, float], ...] = (
    (7 * 3600.0, 9 * 3600.0),
    (11 * 3600.0, 13 * 3600.0),
    (17 * 3600.0, 20 * 3600.0),
)


@dataclass(frozen=True, slots=True)
class ScenarioConfig:
    seed: int = 42
    network_size: int = 60
    spacing_m: float = 120.0
    network_seed: int = 0
    cache_size: int = 8192
    #: 反图距离表缓存上限；0=不限制。200×200 压测可设有限值限制内存。
    table_cache_size: int = 0
    horizon_s: float = 86400.0
    drain_s: float = 7200.0
    dispatch_interval_s: float = 300.0
    snapshot_interval_s: float = 3600.0
    riders: int = 60
    rider_capacity: int = 3
    base_rate_per_s: float = 0.0073
    peak_windows: tuple[tuple[float, float], ...] = DEFAULT_PEAK_WINDOWS
    peak_multiplier: float = 3.0
    promise_window_s: float = 2700.0
    meal_prep_mean_s: float = 600.0
    meal_prep_sigma_s: float = 180.0
    meal_prep_min_s: float = 60.0
    cancel_probability: float = 0.02
    cancel_delay_min_s: float = 30.0
    cancel_delay_max_s: float = 300.0
    travel_noise_sigma: float = 0.10
    travel_noise_min: float = 0.70
    travel_noise_max: float = 1.50
    region_side: int = 4
    rider_start_nodes: tuple[int, ...] | None = None

    def __post_init__(self) -> None:
        if self.network_size < 2:
            raise ValueError("network_size 至少为 2")
        if self.cache_size < 0 or self.table_cache_size < 0:
            raise ValueError("cache_size/table_cache_size 不能为负")
        if self.horizon_s <= 0 or self.drain_s < 0 or self.dispatch_interval_s <= 0:
            raise ValueError("horizon_s/interval 必须为正，drain_s 不得为负")
        if self.snapshot_interval_s <= 0:
            raise ValueError("snapshot_interval_s 必须为正")
        if self.riders < 1 or self.rider_capacity < 1:
            raise ValueError("riders/rider_capacity 必须 >=1")
        if self.base_rate_per_s <= 0:
            raise ValueError("base_rate_per_s 必须 >0")
        if self.peak_multiplier < 1:
            raise ValueError("peak_multiplier 必须 >=1")
        for start, end in self.peak_windows:
            if start < 0 or end <= start:
                raise ValueError("peak window 必须为合法 [start,end)")
        if self.promise_window_s <= 0 or self.meal_prep_min_s < 0 or self.meal_prep_mean_s < 0:
            raise ValueError("时间参数非法")
        if not (0 <= self.cancel_probability <= 1):
            raise ValueError("cancel_probability 必须在 [0,1]")
        if not (0 <= self.cancel_delay_min_s <= self.cancel_delay_max_s):
            raise ValueError("cancel delay 非法")
        if self.region_side < 1 or self.network_size % self.region_side != 0:
            raise ValueError("network_size 必须能被 region_side 整除")

    def in_peak(self, t: float) -> bool:
        day_t = t % 86400.0
        return any(start <= day_t < end for start, end in self.peak_windows)

    def rate_at(self, t: float) -> float:
        return self.base_rate_per_s * (self.peak_multiplier if self.in_peak(t) else 1.0)


@dataclass(frozen=True, slots=True)
class OrderScenario:
    """一张订单的可见事实 + 仅仿真内核可用的真值。"""

    order: Order
    true_ready_at: float
    cancel_at: float | None = None


@dataclass(frozen=True, slots=True)
class Scenario:
    config: ScenarioConfig
    seed_set: SeedSet
    network: RoadNetwork
    riders: tuple[RiderSpec, ...]
    orders: tuple[OrderScenario, ...]
    snapshots: tuple[CongestionSnapshot, ...]

    def snapshot_at(self, t: float) -> CongestionSnapshot:
        interval = self.config.snapshot_interval_s
        index = int(math.floor(max(0.0, t) / interval))
        return self.snapshots[min(max(index, 0), len(self.snapshots) - 1)]

    def predicted_ready_at(self, truth: OrderScenario, epsilon: float) -> float:
        """预测相对出餐时长偏差：created + (true_ready-created)*(1+epsilon)。"""
        if epsilon < 0:
            raise ValueError("epsilon 不能为负")
        prep = truth.true_ready_at - truth.order.created_at
        return truth.order.created_at + prep * (1.0 + epsilon)


def generate_scenario(config: ScenarioConfig | None = None) -> Scenario:
    cfg = config or ScenarioConfig()
    seeds = SeedSet.from_master(cfg.seed)
    network = generate_grid_network(
        cfg.network_size,
        spacing_m=cfg.spacing_m,
        seed=cfg.network_seed,
        cache_size=cfg.cache_size,
        table_cache_size=cfg.table_cache_size,
    )
    n_nodes = network.node_count

    # ---- environment stream: 骑手初始位置 ---------------------------------
    env_rng = seeds.rng("environment")
    if cfg.rider_start_nodes is not None:
        if len(cfg.rider_start_nodes) != cfg.riders:
            raise ValueError("rider_start_nodes 数量必须等于 riders")
        starts = tuple(cfg.rider_start_nodes)
        for node in starts:
            if not 0 <= node < n_nodes:
                raise ValueError(f"骑手起点越界: {node}")
    else:
        if cfg.riders > n_nodes:
            raise ValueError("骑手数不能超过路网节点数")
        starts = tuple(env_rng.sample(range(n_nodes), cfg.riders))
    riders = tuple(
        RiderSpec(rider_id=i, start_node=node, capacity=cfg.rider_capacity)
        for i, node in enumerate(starts)
    )

    # ---- environment stream: 每个派单周期的冻结拥堵快照 -------------------------
    total_time = cfg.horizon_s + cfg.drain_s
    n_snapshots = int(math.floor(total_time / cfg.snapshot_interval_s)) + 2
    snapshots: list[CongestionSnapshot] = []
    for epoch in range(n_snapshots):
        t = epoch * cfg.snapshot_interval_s
        peak = cfg.in_peak(t)
        factors: list[float] = []
        for speed_class in range(3):
            base = (1.10, 1.25, 1.45)[speed_class] if peak else 1.0
            jitter = env_rng.uniform(0.95, 1.05)
            factors.append(round(max(1.0, base * jitter), 6))
        snapshots.append(CongestionSnapshot(epoch, (factors[0], factors[1], factors[2])))

    # ---- orders stream: 非齐次泊松（细化法） ----------------------------------
    order_rng = seeds.rng("orders")
    max_rate = cfg.base_rate_per_s * cfg.peak_multiplier
    arrivals: list[float] = []
    t = 0.0
    while True:
        t += order_rng.expovariate(max_rate)
        if t >= cfg.horizon_s:
            break
        if order_rng.random() <= cfg.rate_at(t) / max_rate:
            arrivals.append(t)
    orders: list[Order] = []
    for index, created in enumerate(arrivals, start=1):
        pickup = order_rng.randrange(n_nodes)
        dropoff = order_rng.randrange(n_nodes - 1)
        if dropoff >= pickup:
            dropoff += 1
        orders.append(
            Order(
                order_id=index,
                pickup_node=pickup,
                dropoff_node=dropoff,
                created_at=created,
                promised_at=created + cfg.promise_window_s,
            )
        )

    # ---- meal stream: 真实出餐时刻 ------------------------------------------
    meal_rng = seeds.rng("meal")
    true_ready: list[float] = []
    for order in orders:
        prep = max(cfg.meal_prep_min_s, meal_rng.gauss(cfg.meal_prep_mean_s, cfg.meal_prep_sigma_s))
        true_ready.append(order.created_at + prep)

    # ---- cancel stream: 取消时刻（仅待派时生效） -------------------------------
    cancel_rng = seeds.rng("cancel")
    truths: list[OrderScenario] = []
    for order, ready in zip(orders, true_ready, strict=True):
        cancel_at = None
        if cancel_rng.random() < cfg.cancel_probability:
            delay = cancel_rng.uniform(cfg.cancel_delay_min_s, cfg.cancel_delay_max_s)
            cancel_at = order.created_at + delay
        truths.append(OrderScenario(order, ready, cancel_at))

    return Scenario(
        config=cfg,
        seed_set=seeds,
        network=network,
        riders=riders,
        orders=tuple(truths),
        snapshots=tuple(snapshots),
    )


def travel_noise_stream(scenario: Scenario) -> TravelNoiseStream:
    cfg = scenario.config
    return TravelNoiseStream(
        scenario.seed_set.travel,
        sigma=cfg.travel_noise_sigma,
        min_factor=cfg.travel_noise_min,
        max_factor=cfg.travel_noise_max,
    )


def environment_options(config: ScenarioConfig) -> Mapping[str, int]:
    """便于诊断/报告展示的配置摘要（不参与随机数消耗）。"""
    return {
        "network_size": config.network_size,
        "riders": config.riders,
        "capacity": config.rider_capacity,
        "dispatch_interval_s": int(config.dispatch_interval_s),
    }
