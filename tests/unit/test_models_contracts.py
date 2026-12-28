"""FR-01 状态机 + 决策上下文信息隔离的单元测试。"""

from __future__ import annotations

import pytest

from dispatch.contracts import CostPolicy, DecisionContext, InfoLevel
from dispatch.domain.models import (
    TERMINAL_ORDER_STATES,
    InvalidTransitionError,
    Order,
    OrderState,
    RiderView,
    Stop,
    StopKind,
    can_transition,
    transition_order,
)
from dispatch.domain.network import CongestionSnapshot, generate_grid_network


def test_order_waiting_and_validation() -> None:
    o = Order(1, 2, 5, created_at=10.0, promised_at=100.0)
    assert o.waiting_s(5.0) == 0.0
    assert o.waiting_s(25.0) == 15.0
    with pytest.raises(ValueError):
        Order(1, 2, 2, 0.0, 100.0)
    with pytest.raises(ValueError):
        Order(1, 2, 3, 20.0, 10.0)


def test_state_machine_allowed_and_illegal_transitions() -> None:
    assert transition_order(OrderState.PENDING, OrderState.ASSIGNED) is OrderState.ASSIGNED
    assert can_transition(OrderState.ASSIGNED, OrderState.PICKED_UP)
    assert can_transition(OrderState.ASSIGNED, OrderState.PENDING)
    assert can_transition(OrderState.DELIVERING, OrderState.TIMED_OUT)
    assert can_transition(OrderState.PENDING, OrderState.CANCELLED)
    for terminal in TERMINAL_ORDER_STATES:
        for target in OrderState:
            assert not can_transition(terminal, target)
            with pytest.raises(InvalidTransitionError):
                transition_order(terminal, target)
    # 不允许跳步：待派不能直接送到/配送中
    with pytest.raises(InvalidTransitionError):
        transition_order(OrderState.PENDING, OrderState.DELIVERED)
    with pytest.raises(InvalidTransitionError):
        transition_order(OrderState.PICKED_UP, OrderState.DELIVERED)
    # 超时/送达是交付后的两个互斥结果，不允许互转
    with pytest.raises(InvalidTransitionError):
        transition_order(OrderState.DELIVERED, OrderState.TIMED_OUT)


def test_rider_view_route_invariants() -> None:
    good = RiderView(
        rider_id=0,
        start_node=0,
        start_time=0.0,
        route=(
            Stop(1, StopKind.PICKUP, 1),
            Stop(2, StopKind.PICKUP, 2),
            Stop(1, StopKind.DELIVERY, 3),
        ),
        capacity=3,
        active_orders=2,
        locked_prefix=1,
    )
    assert good.remaining_capacity == 1
    # active_orders 与路线订单种数不一致
    with pytest.raises(ValueError):
        RiderView(0, 0, 0.0, good.route, 3, 1, 0)
    # 重复 pickup
    with pytest.raises(ValueError):
        RiderView(
            0,
            0,
            0.0,
            (Stop(1, StopKind.PICKUP, 1), Stop(1, StopKind.PICKUP, 1)),
            3,
            1,
            0,
        )
    # 先送后取
    with pytest.raises(ValueError):
        RiderView(
            0,
            0,
            0.0,
            (Stop(1, StopKind.DELIVERY, 2), Stop(1, StopKind.PICKUP, 1)),
            3,
            1,
            0,
        )
    with pytest.raises(ValueError):
        RiderView(0, 0, 0.0, (), 1, 0, 1)  # locked_prefix > len(route)


def test_basic_context_rejects_prediction_and_sla_leaks() -> None:
    net = generate_grid_network(3)
    snap = CongestionSnapshot.calm()
    o = Order(1, 1, 2, 0.0, 100.0)
    with pytest.raises(ValueError, match="预测"):
        DecisionContext(
            now=0.0,
            network=net,
            snapshot=snap,
            info_level=InfoLevel.BASIC,
            orders=(o,),
            order_index={1: o},
            riders=(),
            predicted_ready_at={1: 20.0},
        )
    with pytest.raises(ValueError, match="sla_enabled"):
        DecisionContext(
            now=0.0,
            network=net,
            snapshot=snap,
            info_level=InfoLevel.BASIC,
            orders=(o,),
            order_index={1: o},
            riders=(),
            sla_enabled=True,
        )
    ctx = DecisionContext(
        now=1.0,
        network=net,
        snapshot=snap,
        info_level=InfoLevel.ENHANCED,
        orders=(o,),
        order_index={1: o},
        riders=(),
        predicted_ready_at={1: 20.0},
        sla_enabled=True,
    )
    with pytest.raises(TypeError):
        ctx.predicted_ready_at[1] = 99.0  # type: ignore[index]
    with pytest.raises(TypeError):
        ctx.order_index[2] = o  # type: ignore[index]


def test_cost_policy_validation() -> None:
    assert CostPolicy.basic().use_prediction is False
    assert CostPolicy.enhanced().use_sla is True
    assert CostPolicy.basic().weight_total == pytest.approx(1.0)
    assert CostPolicy.enhanced().weight_total == pytest.approx(1.0)
    assert CostPolicy.enhanced().w_mileage == pytest.approx(0.30)
    assert CostPolicy.enhanced().w_slack == pytest.approx(0.30)
    assert CostPolicy.enhanced().w_waiting == pytest.approx(0.0)
    assert CostPolicy.enhanced().w_sla == pytest.approx(0.40)
    # v0.1 旧权重可显式还原，用于复现早期报告
    assert CostPolicy.legacy_enhanced().weight_total == pytest.approx(1.2)
    assert CostPolicy.legacy_enhanced().w_waiting == pytest.approx(0.20)
    with pytest.raises(ValueError):
        CostPolicy(w_mileage=-1)
    with pytest.raises(ValueError):
        CostPolicy(use_sla=True, use_prediction=False)
    with pytest.raises(ValueError):
        CostPolicy(virtual_cost=1.5)


def test_builtin_enhanced_strategies_use_validated_calibrated_policy() -> None:
    from dispatch.dispatch.strategies import DEFAULT_REGISTRY
    from dispatch.experiment.calibrated import CALIBRATED_POLICY

    assert DEFAULT_REGISTRY.create("S2").policy == CALIBRATED_POLICY
    assert DEFAULT_REGISTRY.create("S3").policy == CALIBRATED_POLICY
    assert DEFAULT_REGISTRY.create("S0").policy == CostPolicy.basic()
    assert DEFAULT_REGISTRY.create("S1").policy == CostPolicy.basic()
