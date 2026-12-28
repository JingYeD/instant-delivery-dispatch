"""改派（K6）单元测试：已派未取订单可被重派，锁定中的取货不可改派。"""

from __future__ import annotations

from dataclasses import replace

from dispatch.contracts import (
    Assignment,
    CostPolicy,
    DecisionContext,
    DispatchDecision,
)
from dispatch.dispatch.strategies import DEFAULT_REGISTRY, GreedyStrategy
from dispatch.domain.models import Order, OrderState, RiderSpec, Stop, StopKind
from dispatch.domain.network import CongestionSnapshot, RoadNetwork
from dispatch.experiment.metrics import compute_metrics
from dispatch.simulation.engine import SimulationEngine
from dispatch.simulation.rng import SeedSet
from dispatch.simulation.scenario import OrderScenario, Scenario, ScenarioConfig


def line_network(n_nodes: int = 12) -> RoadNetwork:
    net = RoadNetwork(n_nodes, spacing_m=120.0)
    for i in range(n_nodes - 1):
        net.add_edge(i, i + 1, distance_m=120.0, speed_class=2)
        net.add_edge(i + 1, i, distance_m=120.0, speed_class=2)
    return net


def scenario_config(*, capacity: int = 2) -> ScenarioConfig:
    return ScenarioConfig(
        seed=1,
        network_size=12,
        riders=2,
        rider_capacity=capacity,
        horizon_s=60.0,
        drain_s=60.0,
        dispatch_interval_s=10.0,
        snapshot_interval_s=10.0,
        base_rate_per_s=1.0,
        peak_windows=(),
        peak_multiplier=1.0,
        promise_window_s=1000.0,
        meal_prep_mean_s=0.0,
        meal_prep_sigma_s=0.0,
        meal_prep_min_s=0.0,
        cancel_probability=0.0,
        travel_noise_sigma=0.0,
        region_side=2,
        rider_start_nodes=(0, 10),
    )


def manual_scenario(truths: tuple[OrderScenario, ...], *, capacity: int = 2) -> Scenario:
    cfg = scenario_config(capacity=capacity)
    return Scenario(
        config=cfg,
        seed_set=SeedSet.from_master(cfg.seed),
        network=line_network(12),
        riders=(RiderSpec(0, 0, capacity), RiderSpec(1, 10, capacity)),
        orders=truths,
        snapshots=(CongestionSnapshot.calm(0),),
    )


def truth(order_id: int, pickup: int, dropoff: int) -> OrderScenario:
    order = Order(order_id, pickup, dropoff, created_at=0.0, promised_at=1000.0)
    return OrderScenario(order, true_ready_at=0.0, cancel_at=None)


class ForceReassignGreedy(GreedyStrategy):
    """测试替身：在改派评估时把指定订单强行派给另一个骑手。"""

    def __init__(self, *, force_order_id: int = 2, force_rider_id: int = 1) -> None:
        super().__init__(
            "FORCE", replace(CostPolicy.basic(), reassignment=True)
        )
        self.force_order_id = force_order_id
        self.force_rider_id = force_rider_id
        self.reassign_calls: list[tuple[float, int]] = []

    def decide(self, context: DecisionContext) -> DispatchDecision:
        if (
            len(context.orders) == 1
            and context.now >= 20.0
            and context.orders[0].order_id == self.force_order_id
        ):
            order = context.orders[0]
            self.reassign_calls.append((context.now, order.order_id))
            route = (
                Stop(order.order_id, StopKind.PICKUP, order.pickup_node),
                Stop(order.order_id, StopKind.DELIVERY, order.dropoff_node),
            )
            return DispatchDecision(
                self.name,
                (
                    Assignment(
                        order.order_id,
                        self.force_rider_id,
                        0,
                        1,
                        route,
                        reason="forced_reassign",
                    ),
                ),
            )
        return super().decide(context)


def test_assigned_but_unlocked_order_is_reassigned_and_counted() -> None:
    sc = manual_scenario((truth(1, 1, 2), truth(2, 3, 4)))
    strategy = ForceReassignGreedy()
    engine = SimulationEngine(sc, strategy)
    result = engine.run()

    records = {r.order_id: r for r in result.orders}
    first, second = records[1], records[2]
    # 首派：两张单都在 t=10 派给更近的骑手 0，order 2 插在 order 1 之后
    assert first.assigned_at == 10.0 and first.assigned_rider == 0
    assert second.first_assigned_at == 10.0
    assert second.assigned_rider == 1
    # t=20 时 order 1 已被取走（锁定），order 2 的取货仍在路线后段，可被改派
    assert second.reassign_count == 1
    assert second.assigned_at == 20.0
    assert second.state is OrderState.DELIVERED
    assert strategy.reassign_calls == [(20.0, 2)]
    assert result.extra["reassignment"] is True

    # 事件链：ASSIGNED -> PENDING -> ASSIGNED，且记录原/新骑手
    transitions = [
        (
            e.time,
            str(e.data()["from"]),
            str(e.data()["to"]),
            e.rider_id,
            str(e.data().get("reason", "")),
        )
        for e in result.events
        if e.order_id == 2
        and e.kind.startswith("order_")
        and e.kind not in {"order_arrived"}
    ]
    assert (10.0, "pending", "assigned", 0, "dispatch") in transitions
    assert (20.0, "assigned", "pending", 0, "reassign") in transitions
    assert (20.0, "pending", "assigned", 1, "reassign") in transitions

    metrics = compute_metrics(result)
    # 两单都送达：order1 改派 0 次，order2 改派 1 次 -> 平均 0.5
    assert metrics["K6_mean_reassignment"] == 0.5
    assert metrics["K1_on_time_rate"] == 1.0


def test_locked_pickup_is_not_reassigned() -> None:
    # 只有一张单：t=10 派给骑手 0 后，骑手 0 立即驶向该单取货点（锁定首段）
    sc = manual_scenario((truth(2, 2, 4),), capacity=1)
    strategy = ForceReassignGreedy(force_order_id=2, force_rider_id=1)
    result = SimulationEngine(sc, strategy).run()

    record = result.orders[0]
    assert record.assigned_rider == 0
    assert record.reassign_count == 0
    assert strategy.reassign_calls == []
    assert compute_metrics(result)["K6_mean_reassignment"] == 0.0


def test_reassignment_disabled_by_default_and_reproducible() -> None:
    from dispatch.dispatch.strategies import builtin_registry

    registry = builtin_registry()
    assert registry.create("S2").policy.reassignment is False
    assert registry.create("S3").policy.reassignment is False
    assert registry.create("S2r").policy.reassignment is True
    assert registry.create("S3r").policy.reassignment is True

    # 同一场景、同一种子，S2r 两次运行结果一致（K9 约束同样覆盖改派）
    sc = manual_scenario((truth(1, 1, 2), truth(2, 3, 4)))
    r1 = SimulationEngine(sc, "S2r", epsilon=0.1).run()
    r2 = SimulationEngine(sc, "S2r", epsilon=0.1).run()
    assert r1.events == r2.events
    assert r1.orders == r2.orders
    assert compute_metrics(r1)["K6_mean_reassignment"] == compute_metrics(r2)[
        "K6_mean_reassignment"
    ]
    assert DEFAULT_REGISTRY.create("S2r").name == "S2r"
