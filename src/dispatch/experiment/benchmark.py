"""K8 单批派单耗时 benchmark：16 单 × 60 骑手、冷缓存、剪枝未实现/关闭。

用独立的 60×60 路网与一批待派订单构造 DecisionContext，只测 strategy.decide 的墙钟时间。
每个 trial 前 net.clear_cache() 模拟冷启动（包含反图距离表构建）；不修改业务场景。
"""

from __future__ import annotations

import time
from dataclasses import asdict, dataclass, replace

from dispatch.contracts import DecisionContext, InfoLevel
from dispatch.dispatch.strategies import DEFAULT_REGISTRY, Strategy
from dispatch.domain.models import Order, RiderSpec, RiderView
from dispatch.domain.network import CongestionSnapshot, generate_grid_network
from dispatch.simulation.rng import SeedSet
from dispatch.simulation.scenario import OrderScenario, Scenario, ScenarioConfig


@dataclass(frozen=True, slots=True)
class BatchBenchmarkResult:
    strategy: str
    orders: int
    riders: int
    trials: int
    cold_times_s: tuple[float, ...]
    warm_time_s: float
    cold_max_s: float
    cold_mean_s: float
    warm_target_s: float = 1.5

    def passed_cold(self) -> bool:
        return self.cold_max_s <= self.warm_target_s

    def to_dict(self) -> dict[str, object]:
        d = asdict(self)
        d["passed_cold"] = self.passed_cold()
        return d


def build_benchmark_scenario(
    *,
    seed: int = 2026,
    n_orders: int = 16,
    n_riders: int = 60,
    network_size: int = 60,
    capacity: int = 3,
    table_cache_size: int = 0,
) -> tuple[Scenario, tuple[OrderScenario, ...]]:
    if n_riders > network_size * network_size:
        raise ValueError("骑手数超过节点数")
    cfg = ScenarioConfig(
        seed=seed,
        network_size=network_size,
        riders=n_riders,
        rider_capacity=capacity,
        horizon_s=300.0,
        drain_s=0.0,
        dispatch_interval_s=300.0,
        snapshot_interval_s=300.0,
        base_rate_per_s=1.0,
        peak_windows=(),
        peak_multiplier=1.0,
        promise_window_s=2700.0,
        meal_prep_mean_s=600.0,
        meal_prep_sigma_s=180.0,
        travel_noise_sigma=0.10,
        region_side=4 if network_size % 4 == 0 else 1,
        table_cache_size=table_cache_size,
        rider_start_nodes=None,
    )
    net = generate_grid_network(
        network_size,
        spacing_m=cfg.spacing_m,
        seed=0,
        cache_size=65536,
        table_cache_size=table_cache_size,
    )
    seeds = SeedSet.from_master(seed)
    env = seeds.rng("environment")
    starts = tuple(env.sample(range(net.node_count), n_riders))
    order_rng = seeds.rng("orders")
    meal_rng = seeds.rng("meal")
    truths: list[OrderScenario] = []
    for i in range(n_orders):
        pickup = order_rng.randrange(net.node_count)
        dropoff = order_rng.randrange(net.node_count - 1)
        if dropoff >= pickup:
            dropoff += 1
        order = Order(i + 1, pickup, dropoff, 0.0, cfg.promise_window_s)
        prep = max(cfg.meal_prep_min_s, meal_rng.gauss(cfg.meal_prep_mean_s, cfg.meal_prep_sigma_s))
        truths.append(OrderScenario(order, prep, None))
    config = replace(cfg, rider_start_nodes=starts)
    riders = tuple(RiderSpec(i, node, capacity) for i, node in enumerate(starts))
    scenario = Scenario(
        config=config,
        seed_set=seeds,
        network=net,
        riders=riders,
        orders=tuple(truths),
        snapshots=(CongestionSnapshot(0, (1.10, 1.20, 1.30)),),
    )
    return scenario, tuple(truths)


def build_benchmark_context(
    scenario: Scenario, strategy: Strategy, epsilon: float = 0.1
) -> DecisionContext:
    truths = scenario.orders
    orders = tuple(t.order for t in truths)
    now = 0.0
    riders = tuple(
        RiderView(
            rider_id=r.rider_id,
            start_node=r.start_node,
            start_time=now,
            route=(),
            capacity=r.capacity,
            active_orders=0,
            locked_prefix=0,
        )
        for r in scenario.riders
    )
    enhanced = strategy.policy.use_prediction
    predictions = (
        {t.order.order_id: scenario.predicted_ready_at(t, epsilon) for t in truths}
        if enhanced
        else {}
    )
    return DecisionContext(
        now=now,
        network=scenario.network,
        snapshot=scenario.snapshots[0],
        info_level=InfoLevel.ENHANCED if enhanced else InfoLevel.BASIC,
        orders=orders,
        order_index={o.order_id: o for o in orders},
        riders=riders,
        predicted_ready_at=predictions,
        sla_enabled=bool(strategy.policy.use_sla),
    )


def benchmark_single_batch(
    strategy_name: str,
    *,
    seed: int = 2026,
    n_orders: int = 16,
    n_riders: int = 60,
    network_size: int = 60,
    trials: int = 3,
    epsilon: float = 0.1,
    table_cache_size: int = 0,
) -> BatchBenchmarkResult:
    if trials < 1:
        raise ValueError("trials 必须 >=1")
    scenario, _ = build_benchmark_scenario(
        seed=seed,
        n_orders=n_orders,
        n_riders=n_riders,
        network_size=network_size,
        table_cache_size=table_cache_size,
    )
    strategy = DEFAULT_REGISTRY.create(strategy_name)
    ctx = build_benchmark_context(scenario, strategy, epsilon)
    cold: list[float] = []
    for _ in range(trials):
        scenario.network.clear_cache()
        start = time.perf_counter()
        decision = strategy.decide(ctx)
        elapsed = time.perf_counter() - start
        if len(decision.decisions) != n_orders:
            raise AssertionError("benchmark 决策数不符")
        cold.append(elapsed)
    start = time.perf_counter()
    strategy.decide(ctx)  # warm: 不清缓存
    warm = time.perf_counter() - start
    return BatchBenchmarkResult(
        strategy=strategy_name,
        orders=n_orders,
        riders=n_riders,
        trials=trials,
        cold_times_s=tuple(cold),
        warm_time_s=warm,
        cold_max_s=max(cold),
        cold_mean_s=sum(cold) / len(cold),
    )
