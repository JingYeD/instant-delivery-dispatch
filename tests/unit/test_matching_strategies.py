"""FR-06/FR-07 外层匹配、虚拟列与 S0–S3 策略的单元/集成型单测。"""

from __future__ import annotations

import itertools
import random
from dataclasses import replace

import pytest

from dispatch.contracts import (
    Assignment,
    CostPolicy,
    DecisionContext,
    DispatchDecision,
    InfoLevel,
)
from dispatch.dispatch.matching import assignment_cost, solve_assignment
from dispatch.dispatch.strategies import (
    BatchMatchingStrategy,
    GreedyStrategy,
    NearestRiderGreedyStrategy,
    UnknownStrategyError,
    builtin_registry,
)
from dispatch.domain.models import Order, RiderSpec, RiderView, Stop, StopKind
from dispatch.domain.network import CongestionSnapshot, RoadNetwork


def line_network(n_nodes: int = 12) -> RoadNetwork:
    net = RoadNetwork(n_nodes, spacing_m=120.0)
    for i in range(n_nodes - 1):
        net.add_edge(i, i + 1, distance_m=120.0, speed_class=2)
        net.add_edge(i + 1, i, distance_m=120.0, speed_class=2)
    return net


SNAP = CongestionSnapshot.calm()


def brute_force(matrix: list[list[float]]) -> tuple[float, list[int]]:
    n, m = len(matrix), len(matrix[0])
    best = float("inf")
    best_cols: list[int] = []
    for perm in itertools.permutations(range(m), n):
        cost = sum(matrix[i][perm[i]] for i in range(n))
        if cost < best:  # 同价保留字典序最小列排列
            best = cost
            best_cols = list(perm)
    return best, best_cols


def test_hungarian_matches_bruteforce_on_random_rectangular_matrices() -> None:
    rng = random.Random(20261225)
    for _ in range(60):
        n = rng.randint(1, 5)
        m = rng.randint(n, n + 4)
        matrix = [
            [rng.choice([0.0, 0.1, 0.25, 0.5, 0.8, 1.0, 2.0]) for _ in range(m)] for _ in range(n)
        ]
        cols = solve_assignment(matrix)
        best, _ = brute_force(matrix)
        assert len(cols) == n and len(set(cols)) == n
        assert assignment_cost(matrix, cols) == pytest.approx(best)
        assert all(0 <= c < m for c in cols)


def test_hungarian_edge_cases_and_infeasible() -> None:
    assert solve_assignment([]) == []
    assert solve_assignment([[5.0]]) == [0]
    # 1 行多列选最小且 tie 选最左列
    assert solve_assignment([[2.0, 1.0, 1.0]]) == [1]
    # 虚拟列：真实列太贵时选虚拟列
    matrix = [[0.9, 0.1, 0.8], [0.95, 0.85, 0.8]]
    cols = solve_assignment(matrix)
    assert cols[0] == 1 and cols[1] == 2
    with pytest.raises(ValueError):
        solve_assignment([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])  # cols < rows
    with pytest.raises(ValueError):
        solve_assignment([[1.0], [1.0, 2.0]])  # 非矩形


def make_context(
    orders: list[Order],
    riders: list[RiderView],
    *,
    enhanced: bool,
    predictions: dict[int, float] | None = None,
    extra_orders: list[Order] | None = None,
    now: float = 0.0,
    net: RoadNetwork | None = None,
) -> DecisionContext:
    network = net or line_network(12)
    index = {o.order_id: o for o in orders}
    for o in extra_orders or []:
        index[o.order_id] = o
    return DecisionContext(
        now=now,
        network=network,
        snapshot=SNAP,
        info_level=InfoLevel.ENHANCED if enhanced else InfoLevel.BASIC,
        orders=tuple(orders),
        order_index=index,
        riders=tuple(riders),
        predicted_ready_at=(predictions or {}) if enhanced else {},
        sla_enabled=enhanced,
    )


def check_decision_apply(
    decision: DispatchDecision, orders: list[Order], riders: list[RiderView]
) -> None:
    by_id = {o.order_id: o for o in orders}
    assert len(decision.decisions) == len(orders)
    assert [a.order_id for a in decision.decisions] == sorted(o.order_id for o in orders)
    working: dict[int, RiderView] = {r.rider_id: r for r in riders}
    for a in decision.decisions:
        o = by_id[a.order_id]
        if a.rider_id is None:
            assert a.route_after is None and a.breakdown is None
            continue
        assert (
            a.route_after is not None and a.pickup_index is not None and a.dropoff_index is not None
        )
        old = working[a.rider_id]
        assert len(a.route_after) == len(old.route) + 2
        assert a.route_after[a.pickup_index] == Stop(o.order_id, StopKind.PICKUP, o.pickup_node)
        assert a.route_after[a.dropoff_index] == Stop(o.order_id, StopKind.DELIVERY, o.dropoff_node)
        assert a.pickup_index < a.dropoff_index
        # 旧停靠点相对顺序不变
        old_positions = [i for i, s in enumerate(a.route_after) if s in old.route]
        assert tuple(a.route_after[i] for i in old_positions) == old.route
        working[a.rider_id] = replace(old, route=a.route_after, active_orders=old.active_orders + 1)
        assert working[a.rider_id].remaining_capacity >= 0
        assert a.breakdown is not None and a.score is not None
        assert 0.0 <= a.score <= 1.0 + 1e-12


@pytest.mark.parametrize("name", ["S0", "S1", "S2", "S3"])
def test_four_strategies_run_and_return_valid_decisions(name: str) -> None:
    net = line_network(12)
    riders = [
        RiderView(0, 0, 0.0, (), 2, 0, 0),
        RiderView(1, 5, 0.0, (), 2, 0, 0),
        RiderView(2, 10, 0.0, (), 2, 0, 0),
    ]
    orders = [
        Order(1, 2, 4, 0.0, 55.0),
        Order(2, 6, 8, 5.0, 70.0),
        Order(3, 9, 11, 10.0, 65.0),
    ]
    enhanced = name in {"S2", "S3"}
    predictions = {1: 8.0, 2: 8.0, 3: 20.0}
    ctx = make_context(
        orders, riders, enhanced=enhanced, predictions=predictions, now=10.0, net=net
    )
    strategy = builtin_registry().create(name)
    decision = strategy.decide(ctx)
    assert decision.strategy == name
    check_decision_apply(decision, orders, riders)
    assert sum(1 for a in decision.decisions if a.rider_id is not None) >= 1
    # 确定性：同输入重复调用（忽略墙钟计时）完全相同
    again = strategy.decide(ctx)
    assert replace(decision, elapsed_s=0.0) == replace(again, elapsed_s=0.0)


def test_information_level_guard() -> None:
    o = Order(1, 2, 4, 0.0, 55.0)
    riders = [RiderView(0, 0, 0.0, (), 2, 0, 0)]
    basic = make_context([o], riders, enhanced=False)
    enhanced = make_context([o], riders, enhanced=True, predictions={1: 8.0})
    with pytest.raises(ValueError):
        GreedyStrategy("S2", CostPolicy.enhanced()).decide(basic)
    with pytest.raises(ValueError):
        BatchMatchingStrategy("S3", CostPolicy.enhanced()).decide(basic)
    # 基础策略在 enhanced 上下文上仍可运行但完全忽略预测；结果应与 basic 相同（同可见字段）
    a = GreedyStrategy("S0", CostPolicy.basic()).decide(basic)
    b = GreedyStrategy("S0", CostPolicy.basic()).decide(enhanced)
    assert replace(a, elapsed_s=0.0) == replace(b, elapsed_s=0.0)


def test_batch_capacity_copies_and_virtual_unassigned() -> None:
    net = line_network(12)
    rider = RiderView(0, 0, 0.0, (), 2, 0, 0)
    orders = [Order(i, 1, 2, 0.0, 100.0) for i in (1, 2, 3)]
    ctx = make_context(orders, [rider], enhanced=False, net=net)
    decision = BatchMatchingStrategy("S1", CostPolicy.basic()).decide(ctx)
    check_decision_apply(decision, orders, [rider])
    assigned = [a for a in decision.decisions if a.rider_id is not None]
    assert len(assigned) == 2
    unassigned = [a for a in decision.decisions if a.rider_id is None]
    assert len(unassigned) == 1 and unassigned[0].reason.startswith("virtual")
    # 最终路线4个停靠点、载单2不超容量
    assert len(assigned[-1].route_after or ()) == 4

    greedy = GreedyStrategy("S0", CostPolicy.basic()).decide(ctx)
    check_decision_apply(greedy, orders, [rider])
    assert sum(a.rider_id is not None for a in greedy.decisions) == 2
    assert any(a.reason == "no_feasible_rider" for a in greedy.decisions)


def test_registry_plugin_and_unknown() -> None:
    reg = builtin_registry()
    assert reg.names() == ("S0", "S0n", "S1", "S2", "S2r", "S3", "S3r")
    assert reg.create("S2r").policy.reassignment is True
    assert reg.create("S3r").policy.reassignment is True
    assert reg.create("S2").policy.reassignment is False
    assert reg.create("S3").policy.reassignment is False
    with pytest.raises(UnknownStrategyError):
        reg.create("NOPE")
    with pytest.raises(ValueError):
        reg.register("S0", lambda: GreedyStrategy("S0", CostPolicy.basic()))

    class Dummy:
        name = "DUMMY"
        policy = CostPolicy.basic()

        def decide(self, context: DecisionContext) -> DispatchDecision:
            return DispatchDecision(
                self.name,
                tuple(Assignment(o.order_id, None, reason="dummy") for o in context.orders),
            )

    reg.register("DUMMY", Dummy)
    assert "DUMMY" in reg
    assert isinstance(reg.create("DUMMY"), Dummy)
    # 原 DEFAULT_REGISTRY 不受影响
    assert "DUMMY" not in builtin_registry()


def test_nearest_rider_greedy_picks_min_eta_and_appends_route() -> None:
    net = line_network(12)
    riders = [
        RiderView(0, 0, 0.0, (), 2, 0, 0),
        RiderView(1, 5, 0.0, (), 2, 0, 0),
    ]
    orders = [
        Order(1, 3, 8, 0.0, 1000.0),
        Order(2, 7, 9, 0.0, 1000.0),
    ]
    ctx = make_context(orders, riders, enhanced=False, net=net)
    strategy = NearestRiderGreedyStrategy("S0n", CostPolicy.basic())
    decision = strategy.decide(ctx)
    assert decision.strategy == "S0n"
    assert [a.order_id for a in decision.decisions] == [1, 2]
    first, second = decision.decisions
    # 取货点3：rider0 ETA30s，rider1 ETA20s -> rider1
    assert first.rider_id == 1 and first.pickup_index == 0 and first.dropoff_index == 1
    assert first.route_after == (
        Stop(1, StopKind.PICKUP, 3),
        Stop(1, StopKind.DELIVERY, 8),
    )
    assert first.reason == "nearest_rider"
    assert first.score is None and first.breakdown is None
    assert first.candidates_considered == 2
    # 第二单以更新后的 r1 路线继续追加（不重排旧停靠点）：
    # rider1 start_node=5 -> 7 ETA20s，仍比 rider0（70s）近，rider1 cap2 还有空位
    assert second.rider_id == 1
    assert second.pickup_index == 2 and second.dropoff_index == 3
    assert second.route_after == first.route_after + (
        Stop(2, StopKind.PICKUP, 7),
        Stop(2, StopKind.DELIVERY, 9),
    )
    # 确定性：同输入再跑完全相同（忽略墙钟）
    again = strategy.decide(ctx)
    assert replace(decision, elapsed_s=0.0) == replace(again, elapsed_s=0.0)


def test_nearest_rider_greedy_capacity_tiebreak_and_no_prediction() -> None:
    net = line_network(12)
    riders = [
        RiderView(2, 4, 0.0, (), 1, 0, 0),
        RiderView(1, 4, 0.0, (), 1, 0, 0),
    ]
    orders = [Order(1, 2, 8, 0.0, 1000.0), Order(2, 3, 9, 0.0, 1000.0)]
    ctx = make_context(orders, riders, enhanced=False, net=net)
    strategy = NearestRiderGreedyStrategy("S0n", CostPolicy.basic())
    decision = strategy.decide(ctx)
    # 两骑手起点相同、容量相同 -> tie-break 选 rider_id 小的 1
    assert decision.decisions[0].rider_id == 1
    # rider1 容量用完后，第二单只能给 rider2
    assert decision.decisions[1].rider_id == 2
    assert decision.decisions[1].route_after == (
        Stop(2, StopKind.PICKUP, 3),
        Stop(2, StopKind.DELIVERY, 9),
    )
    # 无可用骑手 -> 未派，不硬造
    busy_rider = RiderView(
        0,
        0,
        0.0,
        (Stop(99, StopKind.PICKUP, 1), Stop(99, StopKind.DELIVERY, 2)),
        1,
        1,
        0,
    )
    only = make_context([Order(3, 1, 9, 0.0, 1000.0)], [busy_rider], enhanced=False, net=net)
    none = strategy.decide(only)
    assert none.decisions[0].rider_id is None and none.decisions[0].reason == "no_feasible_rider"
    with pytest.raises(ValueError):
        NearestRiderGreedyStrategy("S0n", CostPolicy.enhanced()).decide(ctx)


def test_rider_spec_and_stop_kind_values() -> None:
    spec = RiderSpec(1, 2)
    assert spec.capacity == 3
    assert (
        StopKind.PICKUP.value == "pickup"
        and Stop(1, StopKind.DELIVERY, 2).kind is StopKind.DELIVERY
    )
    with pytest.raises(ValueError):
        RiderSpec(0, 0, capacity=0)
