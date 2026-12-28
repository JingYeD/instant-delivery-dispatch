"""FR-04/FR-05 时间表、成本函数、插入枚举的单测。"""

from __future__ import annotations

from dataclasses import replace
from math import comb

import pytest

from dispatch.contracts import CostBreakdown, CostPolicy, InsertionOption, PruningConfig
from dispatch.dispatch.cost import best_per_rider, best_scored, score_candidates
from dispatch.dispatch.insertion import enumerate_insertions, evaluate_route
from dispatch.domain.models import Order, RiderView, Stop, StopKind
from dispatch.domain.network import CongestionSnapshot, RoadNetwork


def line_network(n_nodes: int = 8) -> RoadNetwork:
    """前 n_nodes 个节点排成一条双向快车道，相邻边 120m / 12mps = 10s。"""
    net = RoadNetwork(n_nodes, spacing_m=120.0)
    for i in range(n_nodes - 1):
        net.add_edge(i, i + 1, distance_m=120.0, speed_class=2)
        net.add_edge(i + 1, i, distance_m=120.0, speed_class=2)
    return net


SNAP = CongestionSnapshot.calm()


def make_stop(order_id: int, kind: StopKind, node: int) -> Stop:
    return Stop(order_id, kind, node)


def existing_orders(k: int) -> tuple[dict[int, Order], tuple[Stop, ...]]:
    index: dict[int, Order] = {}
    stops: list[Stop] = []
    for i in range(k):
        oid = 100 + i
        index[oid] = Order(oid, 1, 2, created_at=0.0, promised_at=1000.0)
        stops.extend([Stop(oid, StopKind.PICKUP, 1), Stop(oid, StopKind.DELIVERY, 2)])
    return index, tuple(stops)


def test_route_schedule_travel_and_wait_with_prediction() -> None:
    net = line_network()
    order = Order(1, 2, 4, 0.0, 50.0)
    stops = [Stop(1, StopKind.PICKUP, 2), Stop(1, StopKind.DELIVERY, 4)]
    base = evaluate_route(net, SNAP, 0, 0.0, stops, {1: order}, predictions=None)
    assert base is not None
    assert base.arrivals == pytest.approx((20.0, 40.0))
    assert base.deliveries[1] == 40.0
    assert base.total_distance_m == 480.0
    assert base.total_wait_s == 0.0
    assert base.total_tardiness_s == 0.0
    pred = evaluate_route(net, SNAP, 0, 0.0, stops, {1: order}, predictions={1: 35.0})
    assert pred is not None
    assert pred.arrivals == pytest.approx((20.0, 55.0))
    assert pred.deliveries[1] == 55.0
    assert pred.total_wait_s == 15.0
    assert pred.total_tardiness_s == 5.0
    # 不可达
    assert evaluate_route(net, SNAP, 0, 0.0, [Stop(1, StopKind.PICKUP, 30)], {1: order}) is None


@pytest.mark.parametrize("k", [1, 2, 3, 4])
def test_insertion_enumeration_counts_and_structure(k: int) -> None:
    net = line_network()
    index, route = existing_orders(k)
    new = Order(999, 3, 4, 0.0, 1000.0)
    rider = RiderView(0, 0, 0.0, route, capacity=k + 1, active_orders=k, locked_prefix=0)
    opts = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=CostPolicy.basic(),
    )
    assert len(opts) == comb(2 * k + 2, 2)
    assert len(opts) == {1: 6, 2: 15, 3: 28, 4: 45}[k]
    existing_ids = {s.order_id for s in route}
    for opt in opts:
        assert len(opt.route) == len(route) + 2
        assert opt.route[opt.pickup_index] == Stop(999, StopKind.PICKUP, 3)
        assert opt.route[opt.dropoff_index] == Stop(999, StopKind.DELIVERY, 4)
        assert opt.pickup_index < opt.dropoff_index
        # 原有停靠点相对顺序不变
        assert tuple(s for s in opt.route if s.order_id in existing_ids) == route
        assert opt.cost.mileage_m >= 0
        assert opt.cost.slack_loss_s >= 0
        assert opt.cost.waiting_delta_s == 0
        assert opt.cost.sla_penalty_s == 0


def test_locked_prefix_and_capacity_limits() -> None:
    net = line_network()
    index, route = existing_orders(2)
    new = Order(999, 3, 4, 0.0, 1000.0)
    rider = RiderView(0, 0, 0.0, route, 3, 2, locked_prefix=1)
    opts = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=CostPolicy.basic(),
    )
    assert len(opts) == comb(len(route) + 1, 2) == 10
    for opt in opts:
        assert opt.pickup_index >= 1
        assert opt.route[0] == route[0]
    full = RiderView(0, 0, 0.0, route, 2, 2, locked_prefix=0)
    assert (
        enumerate_insertions(
            network=net,
            snapshot=SNAP,
            rider=full,
            new_order=new,
            order_index=index,
            policy=CostPolicy.basic(),
        )
        == []
    )
    unreachable = Order(998, 30, 4, 0.0, 1000.0)
    assert (
        enumerate_insertions(
            network=net,
            snapshot=SNAP,
            rider=rider,
            new_order=unreachable,
            order_index=index,
            policy=CostPolicy.basic(),
        )
        == []
    )


def test_single_candidate_raw_cost_basic_and_enhanced() -> None:
    net = line_network()
    new = Order(1, 2, 4, 0.0, 50.0)
    rider = RiderView(0, 0, 0.0, (), 3, 0, 0)
    basic = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index={1: new},
        policy=CostPolicy.basic(),
        predicted_ready_at={1: 35.0},
    )
    assert len(basic) == 1
    b = basic[0]
    assert b.route == (Stop(1, StopKind.PICKUP, 2), Stop(1, StopKind.DELIVERY, 4))
    assert (b.pickup_index, b.dropoff_index) == (0, 1)
    assert b.delivery_time_new == 40.0
    assert b.cost == CostBreakdown(480.0, 0.0, 0.0, 0.0)
    assert b.total_tardiness_s == 0.0  # basic 不启用 SLA，但原始 tardiness 仍计算
    enhanced = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index={1: new},
        policy=CostPolicy.enhanced(),
        predicted_ready_at={1: 35.0},
    )
    e = enhanced[0]
    assert e.delivery_time_new == 55.0
    assert e.cost.mileage_m == pytest.approx(480.0)
    assert e.cost.slack_loss_s == pytest.approx(0.0)
    assert e.cost.waiting_delta_s == pytest.approx(15.0)
    assert e.cost.sla_penalty_s == pytest.approx(5.0)
    assert e.total_tardiness_s == pytest.approx(5.0)
    assert e.total_wait_s == pytest.approx(15.0)


def test_insertion_into_existing_route_cost_math_and_best_choice() -> None:
    net = line_network()
    a = Order(10, 1, 3, 0.0, 1000.0)
    b = Order(20, 2, 4, 0.0, 1000.0)
    route = (Stop(10, StopKind.PICKUP, 1), Stop(10, StopKind.DELIVERY, 3))
    rider = RiderView(0, 0, 0.0, route, 3, 1, 0)
    opts = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=b,
        order_index={10: a, 20: b},
        policy=CostPolicy.basic(),
    )
    assert len(opts) == 6
    chosen = next(o for o in opts if (o.pickup_index, o.dropoff_index) == (1, 3))
    assert chosen.route == (
        Stop(10, StopKind.PICKUP, 1),
        Stop(20, StopKind.PICKUP, 2),
        Stop(10, StopKind.DELIVERY, 3),
        Stop(20, StopKind.DELIVERY, 4),
    )
    assert chosen.cost.mileage_m == pytest.approx(120.0)  # 480-360
    assert chosen.cost.slack_loss_s == pytest.approx(0.0)
    assert chosen.delivery_time_new == pytest.approx(40.0)
    assert chosen.total_tardiness_s == 0.0
    # 贪心最优：插入后两单都不迟到且绕行最小
    scored = score_candidates(opts, CostPolicy.basic())
    best = best_scored(scored)
    assert best is not None
    assert (best.option.pickup_index, best.option.dropoff_index) == (1, 3)
    assert best.total_score == pytest.approx(0.0)
    # 追加到末尾会额外绕行 360m 且新单晚 20s -> 分数更差
    appended = next(o for o in opts if (o.pickup_index, o.dropoff_index) == (2, 3))
    assert appended.cost.mileage_m == pytest.approx(360.0)
    assert appended.cost.slack_loss_s == pytest.approx(20.0)
    assert appended.delivery_time_new == pytest.approx(60.0)


def _dummy_option(rider: int, cost: CostBreakdown) -> InsertionOption:
    return InsertionOption(rider, (), 0, 1, cost, 0.0, 0.0, 0.0)


def test_normalization_minmax_weighted_and_edge_cases() -> None:
    opts = [
        _dummy_option(0, CostBreakdown(10, 1, 0, 0)),
        _dummy_option(1, CostBreakdown(20, 3, 2, 0)),
        _dummy_option(2, CostBreakdown(30, 5, 4, 0)),
    ]
    scored = score_candidates(opts, CostPolicy.basic())
    assert [s.total_score for s in scored] == pytest.approx([0.0, 0.5, 1.0])
    assert scored[1].normalized == pytest.approx((0.5, 0.5, 0.5, 0.0))
    # 全相等 -> 该分量归一为 0
    equal = score_candidates([_dummy_option(0, CostBreakdown(5, 5, 5, 0))] * 2, CostPolicy.basic())
    assert [s.total_score for s in equal] == [0.0, 0.0]
    assert score_candidates([], CostPolicy.basic()) == []
    # 可负的 waiting 分量 min-max 仍工作
    neg = [
        _dummy_option(0, CostBreakdown(0, 0, -5, 0)),
        _dummy_option(1, CostBreakdown(0, 0, 0, 0)),
        _dummy_option(2, CostBreakdown(0, 0, 5, 0)),
    ]
    ns = [s.normalized[2] for s in score_candidates(neg, CostPolicy.enhanced())]
    assert ns == pytest.approx([0.0, 0.5, 1.0])
    # SLA 启用时权重和归一 -> 总分 [0,1]
    enhanced = score_candidates(opts, CostPolicy.enhanced())
    assert all(-1e-12 <= s.total_score <= 1 + 1e-12 for s in enhanced)
    by_rider = best_per_rider(scored)
    assert set(by_rider) == {0, 1, 2}
    assert best_scored(scored).option.rider_id == 0  # type: ignore[union-attr]
    # 并列按 pickup_index/dropoff_index/rider_id 确定性 tie-break
    tie = [_dummy_option(2, CostBreakdown(1, 1, 0, 0)), _dummy_option(1, CostBreakdown(1, 1, 0, 0))]
    assert best_scored(score_candidates(tie, CostPolicy.basic())).option.rider_id == 1  # type: ignore[union-attr]


def test_pruning_config_defaults_and_validation() -> None:
    assert CostPolicy.basic().pruning.enabled is False
    assert CostPolicy.enhanced().pruning.enabled is False
    assert PruningConfig().enabled is False
    with pytest.raises(ValueError):
        PruningConfig(max_candidates_per_rider=0)


def test_pruning_limits_candidates_and_is_subset_of_exact() -> None:
    net = line_network()
    index, route = existing_orders(4)
    new = Order(999, 3, 4, 0.0, 1000.0)
    rider = RiderView(0, 0, 0.0, route, capacity=5, active_orders=4, locked_prefix=0)
    exact = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=CostPolicy.basic(),
    )
    assert len(exact) == 45
    pruned_policy = replace(
        CostPolicy.basic(),
        pruning=PruningConfig(enabled=True, max_candidates_per_rider=5),
    )
    pruned = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=pruned_policy,
    )
    assert len(pruned) == 5
    exact_keys = {(o.pickup_index, o.dropoff_index) for o in exact}
    pruned_keys = {(o.pickup_index, o.dropoff_index) for o in pruned}
    assert pruned_keys <= exact_keys
    # 同样输入重复运行结果稳定（K9 约束同样覆盖剪枝排序）
    again = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=pruned_policy,
    )
    assert [o.route for o in again] == [o.route for o in pruned]


def test_pruning_with_large_limit_equals_exact_enumeration() -> None:
    net = line_network()
    index, route = existing_orders(2)
    new = Order(999, 3, 4, 0.0, 1000.0)
    rider = RiderView(0, 0, 0.0, route, capacity=3, active_orders=2, locked_prefix=0)
    exact = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=CostPolicy.basic(),
    )
    no_effect = enumerate_insertions(
        network=net,
        snapshot=SNAP,
        rider=rider,
        new_order=new,
        order_index=index,
        policy=replace(
            CostPolicy.basic(),
            pruning=PruningConfig(enabled=True, max_candidates_per_rider=100),
        ),
    )
    assert [(o.pickup_index, o.dropoff_index) for o in no_effect] == [
        (o.pickup_index, o.dropoff_index) for o in exact
    ]
