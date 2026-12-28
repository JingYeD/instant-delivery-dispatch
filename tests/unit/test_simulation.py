"""FR-02/FR-08/FR-09 的随机流、场景、离散事件仿真与 K1–K8 指标测试。"""

from __future__ import annotations

from collections import Counter
from dataclasses import replace

import pytest

from dispatch.contracts import DecisionContext, DispatchDecision
from dispatch.dispatch.strategies import GreedyStrategy
from dispatch.domain.models import Order, OrderState, RiderSpec, transition_order
from dispatch.domain.network import CongestionSnapshot, RoadNetwork
from dispatch.experiment.metrics import compute_metrics, metrics_digest, percentile
from dispatch.simulation.engine import SimulationEngine, run_simulation
from dispatch.simulation.result import SimulationResult
from dispatch.simulation.rng import STREAM_NAMES, SeedSet, TravelNoiseStream, derive_seed
from dispatch.simulation.scenario import (
    OrderScenario,
    Scenario,
    ScenarioConfig,
    generate_scenario,
)


def line_network(n_nodes: int = 12) -> RoadNetwork:
    net = RoadNetwork(n_nodes, spacing_m=120.0)
    for i in range(n_nodes - 1):
        net.add_edge(i, i + 1, distance_m=120.0, speed_class=2)
        net.add_edge(i + 1, i, distance_m=120.0, speed_class=2)
    return net


def manual_config() -> ScenarioConfig:
    return ScenarioConfig(
        seed=1,
        network_size=12,
        riders=1,
        rider_capacity=1,
        horizon_s=20.0,
        drain_s=0.0,
        dispatch_interval_s=10.0,
        base_rate_per_s=1.0,
        peak_windows=(),
        promise_window_s=100.0,
        meal_prep_mean_s=10.0,
        meal_prep_sigma_s=0.0,
        cancel_probability=0.0,
        travel_noise_sigma=0.0,
        region_side=2,
        rider_start_nodes=(0,),
    )


def manual_scenario(truths: tuple[OrderScenario, ...]) -> Scenario:
    cfg = manual_config()
    return Scenario(
        config=cfg,
        seed_set=SeedSet.from_master(cfg.seed),
        network=line_network(12),
        riders=(RiderSpec(0, 0, 1),),
        orders=truths,
        snapshots=(CongestionSnapshot.calm(0),),
    )


def single_order_truth(cancel_at: float | None = None) -> OrderScenario:
    order = Order(1, 2, 4, created_at=0.0, promised_at=100.0)
    return OrderScenario(order, true_ready_at=35.0, cancel_at=cancel_at)


def test_five_independent_seed_streams_and_travel_noise() -> None:
    seeds = SeedSet.from_master(42)
    values = [getattr(seeds, name) for name in STREAM_NAMES]
    assert len(values) == 5 and len(set(values)) == 5
    assert SeedSet.from_master(42) == seeds
    assert SeedSet.from_master(43).orders != seeds.orders
    assert derive_seed(42, "orders") == seeds.orders
    with pytest.raises(ValueError):
        derive_seed(42, "unknown")

    noise = TravelNoiseStream(seeds.travel, sigma=0.1, min_factor=0.7, max_factor=1.5)
    fs = [noise.factor(0, i) for i in range(20)]
    assert fs == [noise.factor(0, i) for i in range(20)]
    assert all(0.7 <= f <= 1.5 for f in fs)
    assert len(set(fs)) > 10
    assert noise.factor(1, 0) != noise.factor(0, 0)
    zero = TravelNoiseStream(1, sigma=0.0)
    assert zero.factor(3, 9) == 1.0


def test_scenario_is_reproducible_and_respects_config() -> None:
    cfg = ScenarioConfig(
        seed=11,
        network_size=10,
        riders=4,
        rider_capacity=2,
        horizon_s=1200.0,
        drain_s=0.0,
        dispatch_interval_s=120.0,
        snapshot_interval_s=120.0,
        base_rate_per_s=0.05,
        peak_windows=((600.0, 900.0),),
        peak_multiplier=2.0,
        promise_window_s=600.0,
        meal_prep_sigma_s=30.0,
        cancel_probability=0.1,
        region_side=2,
    )
    a = generate_scenario(cfg)
    b = generate_scenario(cfg)
    c = generate_scenario(replace(cfg, seed=12))
    assert a.orders == b.orders and a.riders == b.riders and a.snapshots == b.snapshots
    assert a.orders != c.orders
    assert len(a.riders) == 4 and len({r.start_node for r in a.riders}) == 4
    assert all(r.capacity == 2 for r in a.riders)
    assert len(a.orders) > 10
    previous = -1.0
    for index, truth in enumerate(a.orders, start=1):
        o = truth.order
        assert o.order_id == index
        assert previous < o.created_at < cfg.horizon_s
        previous = o.created_at
        assert o.pickup_node != o.dropoff_node
        assert 0 <= o.pickup_node < a.network.node_count
        assert o.promised_at == pytest.approx(o.created_at + cfg.promise_window_s)
        assert truth.true_ready_at >= o.created_at + cfg.meal_prep_min_s
        if truth.cancel_at is not None:
            assert (
                o.created_at + cfg.cancel_delay_min_s
                <= truth.cancel_at
                <= o.created_at + cfg.cancel_delay_max_s
            )
    assert any(t.cancel_at is not None for t in a.orders)
    # 高峰倍率进入订单到达强度；高峰窗口内进单密度应高于非高峰
    assert cfg.rate_at(700.0) == pytest.approx(0.1)
    assert cfg.rate_at(100.0) == pytest.approx(0.05)
    peak_count = sum(1 for t in a.orders if cfg.in_peak(t.order.created_at))
    off_count = len(a.orders) - peak_count
    assert peak_count / 300.0 > off_count / 900.0
    # 拥堵只降速；每个快照 factors>=1，且高峰快照至少有一个 >1
    assert all(f >= 1.0 for snap in a.snapshots for f in snap.factors)
    assert any(max(s.factors) > 1.0 for s in a.snapshots)
    # epsilon=0 时预测时长=真实时长；epsilon>0 成比例
    t0 = a.orders[0]
    assert a.predicted_ready_at(t0, 0.0) == pytest.approx(t0.true_ready_at)
    for eps in (0.1, 0.2):
        prep = t0.true_ready_at - t0.order.created_at
        assert a.predicted_ready_at(t0, eps) == pytest.approx(
            t0.order.created_at + prep * (1 + eps)
        )


def test_scenario_config_table_cache_size_reaches_network() -> None:
    with pytest.raises(ValueError):
        ScenarioConfig(table_cache_size=-1)
    cfg = ScenarioConfig(
        seed=1,
        network_size=8,
        riders=2,
        rider_capacity=1,
        horizon_s=10.0,
        drain_s=0.0,
        dispatch_interval_s=10.0,
        snapshot_interval_s=10.0,
        base_rate_per_s=0.01,
        peak_windows=(),
        promise_window_s=100.0,
        meal_prep_mean_s=10.0,
        meal_prep_sigma_s=0.0,
        cancel_probability=0.0,
        region_side=2,
        table_cache_size=2,
    )
    sc = generate_scenario(cfg)
    for destination in (0, 1, 2):
        assert sc.network.travel_metrics(7, destination) is not None
    assert sc.network.distance_table_count == 2
    assert sc.network.table_evictions == 1


def test_default_scenario_is_about_one_thousand_orders_per_day() -> None:
    sc = generate_scenario(ScenarioConfig())
    assert len(sc.orders) == 1000
    assert sc.config.riders == 60 and sc.config.rider_capacity == 3
    assert len(sc.riders) == 60
    assert sc.config.network_size == 60 and sc.network.node_count == 3600
    assert sc.orders[-1].order.created_at < 86400
    # 常态与高峰都存在
    assert any(sc.config.in_peak(t.order.created_at) for t in sc.orders)
    assert any(not sc.config.in_peak(t.order.created_at) for t in sc.orders)


def test_discrete_event_single_order_timing_and_metrics() -> None:
    sc = manual_scenario((single_order_truth(),))
    result = run_simulation(sc, "S0")
    assert isinstance(result, SimulationResult)
    assert result.strategy == "S0"
    rec = result.orders[0]
    assert rec.state is OrderState.DELIVERED
    assert rec.assigned_at == pytest.approx(10.0)
    assert rec.pickup_arrival_at == pytest.approx(30.0)
    assert rec.picked_up_at == pytest.approx(35.0)
    assert rec.delivered_at == pytest.approx(55.0)
    assert rec.waiting_s == pytest.approx(5.0)
    assert rec.assigned_rider == 0
    assert result.total_distance_m == pytest.approx(480.0)
    assert result.empty_distance_m == pytest.approx(240.0)
    # 状态迁移日志完整：pending→assigned→picked_up→delivering→delivered
    state_events = [
        (e.payload[0][1], e.payload[1][1])
        for e in result.events
        if e.order_id == 1 and e.kind.startswith("order_") and e.kind != "order_arrived"
    ]
    assert state_events == [
        ("pending", "assigned"),
        ("assigned", "picked_up"),
        ("picked_up", "delivering"),
        ("delivering", "delivered"),
    ]
    m = compute_metrics(result)
    assert m["K1_on_time_rate"] == 1.0
    assert m["K2_p95_delivery_s"] == pytest.approx(55.0)
    assert m["K3_mean_positive_wait_s"] == pytest.approx(5.0)
    assert m["K4_empty_mileage_rate"] == pytest.approx(0.5)
    assert m["K5_regional_gini"] == 0.0
    assert m["K6_mean_reassignment"] == 0.0
    assert m["K7_timeout_attribution_counts"] == {
        "meal_delay": 0,
        "capacity_shortage": 0,
        "decision_error": 0,
    }
    assert m["total_orders"] == 1 and m["delivered_count"] == 1
    assert m["cancelled_count"] == 0 and m["unfinished_count"] == 0
    assert m["decision_sample_count"] >= 1
    assert m["K8_max_decision_s"] is not None and m["K8_max_decision_s"] > 0
    json_a = metrics_digest(m)
    json_b = metrics_digest(m)
    assert json_a == json_b


def test_cancellation_before_dispatch_removes_pending_order() -> None:
    sc = manual_scenario((single_order_truth(cancel_at=5.0),))
    result = run_simulation(sc, "S0")
    rec = result.orders[0]
    assert rec.state is OrderState.CANCELLED
    assert rec.assigned_at is None
    assert "order_cancelled" in {e.kind for e in result.events}
    m = compute_metrics(result)
    assert m["total_orders"] == 1 and m["cancelled_count"] == 1
    assert m["delivered_count"] == 0 and m["K1_on_time_rate"] is None
    assert m["unfinished_count"] == 0


def _assert_run_invariants(result: SimulationResult, scenario: Scenario) -> None:
    assert [e.seq for e in result.events] == list(range(len(result.events)))
    times = [e.time for e in result.events]
    assert times == sorted(times)
    # 每条订单的最终状态与事件链一致，所有迁移合法
    current = {t.order.order_id: OrderState.PENDING for t in scenario.orders}
    active_per_rider: Counter[int] = Counter()
    capacity = {r.rider_id: r.capacity for r in scenario.riders}
    for e in result.events:
        if e.order_id is None or not e.kind.startswith("order_") or e.kind == "order_arrived":
            continue
        payload = e.data()
        source = OrderState(str(payload["from"]))
        target = OrderState(str(payload["to"]))
        assert source is current[e.order_id], (e, current[e.order_id])
        assert transition_order(source, target) is target
        current[e.order_id] = target
        if e.kind == "order_assigned":
            assert e.rider_id is not None
            active_per_rider[e.rider_id] += 1
            assert active_per_rider[e.rider_id] <= capacity[e.rider_id]
        elif e.kind == "order_pending" and source is OrderState.ASSIGNED:
            # 改派：先从原骑手占用中释放（随后会再有一条 order_assigned）
            assert e.rider_id is not None
            active_per_rider[e.rider_id] -= 1
            assert active_per_rider[e.rider_id] >= 0
        elif e.kind in {"order_delivered", "order_timed_out"}:
            active_per_rider[int(e.rider_id)] -= 1
            assert active_per_rider[int(e.rider_id)] >= 0
    assert all(active_per_rider[rid] == 0 for rid in capacity)
    for rec in result.orders:
        assert rec.state is current[rec.order_id]
        if rec.state in {OrderState.DELIVERED, OrderState.TIMED_OUT}:
            assert (
                rec.assigned_at is not None
                and rec.picked_up_at is not None
                and rec.delivered_at is not None
            )
            assert rec.order.created_at <= rec.assigned_at <= rec.picked_up_at <= rec.delivered_at
            assert rec.waiting_s >= 0
            assert rec.delivered_at >= rec.true_ready_at
        assert rec.state not in {OrderState.ASSIGNED, OrderState.PICKED_UP, OrderState.DELIVERING}
    # 每次派单只含当前 PENDING 的订单；没有未来订单泄漏
    for dro in result.dispatch_records:
        assert dro.strategy == result.strategy
        assert all(
            o.created_at <= dro.time + 1e-9
            for o in (result.order_by_id()[a.order_id].order for a in dro.decision.decisions)
        )


@pytest.mark.parametrize("name", ["S0", "S1", "S2", "S3", "S2r", "S3r"])
def test_all_strategies_run_end_to_end_and_keep_invariants(name: str) -> None:
    cfg = ScenarioConfig(
        seed=7,
        network_size=8,
        riders=3,
        rider_capacity=2,
        horizon_s=600.0,
        drain_s=600.0,
        dispatch_interval_s=120.0,
        base_rate_per_s=0.05,
        peak_windows=(),
        promise_window_s=600.0,
        meal_prep_mean_s=120.0,
        meal_prep_sigma_s=30.0,
        region_side=2,
    )
    sc = generate_scenario(cfg)
    result = run_simulation(sc, name, epsilon=0.1)
    assert result.strategy == name
    assert len(result.orders) == len(sc.orders)
    _assert_run_invariants(result, sc)
    assert len(result.decision_latencies_s) == len(result.dispatch_records) > 0
    m = compute_metrics(result)
    assert m["total_orders"] == len(sc.orders)
    assert m["delivered_count"] + m["cancelled_count"] + m["unfinished_count"] == len(sc.orders)
    if m["delivered_count"]:
        assert 0.0 <= m["K1_on_time_rate"] <= 1.0  # type: ignore[operator]
    assert m["K8_max_decision_s"] is not None


def test_same_seed_is_deterministic_and_reproducible_k9() -> None:
    cfg = ScenarioConfig(
        seed=19,
        network_size=8,
        riders=4,
        rider_capacity=2,
        horizon_s=400.0,
        drain_s=400.0,
        dispatch_interval_s=100.0,
        base_rate_per_s=0.06,
        peak_windows=(),
        promise_window_s=500.0,
        meal_prep_mean_s=100.0,
        meal_prep_sigma_s=20.0,
        region_side=2,
    )
    sc = generate_scenario(cfg)
    r1 = run_simulation(sc, "S3", epsilon=0.2)
    r2 = run_simulation(sc, "S3", epsilon=0.2)
    assert r1.events == r2.events
    assert r1.orders == r2.orders
    assert r1.total_distance_m == r2.total_distance_m
    assert r1.empty_distance_m == r2.empty_distance_m
    m1, m2 = compute_metrics(r1), compute_metrics(r2)
    deterministic_keys = [k for k in m1 if not k.startswith("K8_") and k != "cache_hit_rate"]
    for key in deterministic_keys:
        assert m1[key] == m2[key], key
    # 不同种子得到不同场景/运行结果
    sc2 = generate_scenario(replace(cfg, seed=20))
    assert sc2.orders != sc.orders
    r3 = run_simulation(sc2, "S3", epsilon=0.2)
    assert [r.order_id for r in r3.orders] != [
        r.order_id for r in r1.orders
    ] or r3.events != r1.events


def test_no_future_information_or_ground_truth_leaks_to_context() -> None:
    class SpyGreedy(GreedyStrategy):
        def __init__(self) -> None:
            super().__init__("S3", _enhanced_policy())
            self.contexts: list[DecisionContext] = []

        def decide(self, context: DecisionContext) -> DispatchDecision:
            self.contexts.append(context)
            return super().decide(context)

    def _enhanced_policy() -> object:
        from dispatch.contracts import CostPolicy

        return CostPolicy.enhanced()

    cfg = ScenarioConfig(
        seed=7,
        network_size=8,
        riders=2,
        rider_capacity=2,
        horizon_s=300.0,
        drain_s=0.0,
        dispatch_interval_s=100.0,
        base_rate_per_s=0.05,
        peak_windows=(),
        promise_window_s=400.0,
        meal_prep_mean_s=100.0,
        meal_prep_sigma_s=20.0,
        region_side=2,
    )
    sc = generate_scenario(cfg)
    spy = SpyGreedy()
    engine = SimulationEngine(sc, spy, epsilon=0.2)
    engine.run()
    assert spy.contexts
    truths = {t.order.order_id: t for t in sc.orders}
    for ctx in spy.contexts:
        # 只包含已到达订单
        assert all(o.created_at <= ctx.now + 1e-9 for o in ctx.order_index.values())
        # enhanced 上下文预测 = 可见公式，不是真值（eps=0.2 时严格大于真值）
        for oid, pred in ctx.predicted_ready_at.items():
            truth = truths[oid]
            assert truth.order.created_at <= ctx.now + 1e-9
            assert pred == pytest.approx(sc.predicted_ready_at(truth, 0.2))
            if truth.true_ready_at > truth.order.created_at:
                assert pred > truth.true_ready_at
        assert ctx.info_level.value == "enhanced" and ctx.sla_enabled
        assert not hasattr(ctx, "true_ready_at") and not hasattr(ctx, "future_orders")


def test_percentile_linear_interpolation() -> None:
    assert percentile([], 95) is None
    assert percentile([5.0], 95) == 5.0
    assert percentile([0.0, 10.0], 50) == 5.0
    assert percentile([1.0, 2.0, 3.0, 4.0, 5.0], 95) == pytest.approx(4.8)
    with pytest.raises(ValueError):
        percentile([1.0], 101)
