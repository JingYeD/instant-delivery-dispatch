"""核心领域实体与订单状态机（FR-01，接口契约 v0.1）。"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from enum import StrEnum


class OrderState(StrEnum):
    PENDING = "pending"  # 待派
    ASSIGNED = "assigned"  # 已派
    PICKED_UP = "picked_up"  # 已取
    DELIVERING = "delivering"  # 配送中
    DELIVERED = "delivered"  # 已送达（准时）
    TIMED_OUT = "timed_out"  # 超时
    CANCELLED = "cancelled"  # 取消


TERMINAL_ORDER_STATES = frozenset(
    {OrderState.DELIVERED, OrderState.TIMED_OUT, OrderState.CANCELLED}
)

#: 暂定迁移图（设计草案，Q-002/Q-007 确认后再冻结）。
ORDER_TRANSITIONS: Mapping[OrderState, frozenset[OrderState]] = {
    OrderState.PENDING: frozenset({OrderState.ASSIGNED, OrderState.CANCELLED}),
    OrderState.ASSIGNED: frozenset(
        {OrderState.PICKED_UP, OrderState.PENDING, OrderState.CANCELLED}
    ),
    OrderState.PICKED_UP: frozenset({OrderState.DELIVERING}),
    OrderState.DELIVERING: frozenset({OrderState.DELIVERED, OrderState.TIMED_OUT}),
    OrderState.DELIVERED: frozenset(),
    OrderState.TIMED_OUT: frozenset(),
    OrderState.CANCELLED: frozenset(),
}


class InvalidTransitionError(ValueError):
    """订单状态非法迁移。"""


def can_transition(source: OrderState, target: OrderState) -> bool:
    return target in ORDER_TRANSITIONS[source]


def transition_order(source: OrderState, target: OrderState) -> OrderState:
    """纯函数版状态迁移：非法迁移抛异常，合法迁移返回目标状态。"""
    if not can_transition(source, target):
        raise InvalidTransitionError(f"非法订单状态迁移: {source.value} -> {target.value}")
    return target


@dataclass(frozen=True, slots=True)
class OrderEvent:
    """一次订单状态迁移的审计记录（回放/验证用）。"""

    order_id: int
    from_state: OrderState
    to_state: OrderState
    at: float
    reason: str = ""


class RiderStatus(StrEnum):
    IDLE = "idle"
    MOVING = "moving"
    WAITING_PICKUP = "waiting_pickup"


@dataclass(frozen=True, slots=True)
class Order:
    """可见订单事实；真实出餐时刻等不可见信息不放在这里。"""

    order_id: int
    pickup_node: int
    dropoff_node: int
    created_at: float
    promised_at: float

    def __post_init__(self) -> None:
        if self.order_id < 0:
            raise ValueError("order_id 必须 >= 0")
        if self.pickup_node < 0 or self.dropoff_node < 0:
            raise ValueError("node 必须 >= 0")
        if self.pickup_node == self.dropoff_node:
            raise ValueError("取货点与送达点不能相同")
        if self.promised_at < self.created_at:
            raise ValueError("promised_at 不能早于 created_at")

    def waiting_s(self, now: float) -> float:
        """已等待时长（秒），非负。"""
        return max(0.0, now - self.created_at)


class StopKind(StrEnum):
    PICKUP = "pickup"
    DELIVERY = "delivery"


@dataclass(frozen=True, slots=True)
class Stop:
    order_id: int
    kind: StopKind
    node: int


@dataclass(frozen=True, slots=True)
class RiderSpec:
    rider_id: int
    start_node: int
    capacity: int = 3

    def __post_init__(self) -> None:
        if self.rider_id < 0 or self.start_node < 0:
            raise ValueError("rider_id/start_node 必须 >= 0")
        if self.capacity < 1:
            raise ValueError("capacity 必须 >= 1")


@dataclass(frozen=True, slots=True)
class RiderView:
    """策略可见的骑手状态快照（被信息结构表约束）。"""

    rider_id: int
    start_node: int
    start_time: float
    route: tuple[Stop, ...]
    capacity: int
    active_orders: int
    locked_prefix: int

    def __post_init__(self) -> None:
        if self.capacity < 1:
            raise ValueError("capacity 必须 >= 1")
        if not (0 <= self.active_orders <= self.capacity):
            raise ValueError("active_orders 必须在 [0, capacity]")
        if not (0 <= self.locked_prefix <= 1) or self.locked_prefix > len(self.route):
            raise ValueError("locked_prefix 必须为 0 或 1 且不超过路线长度")
        seen: dict[int, list[StopKind]] = {}
        for stop in self.route:
            seen.setdefault(stop.order_id, []).append(stop.kind)
        for order_id, kinds in seen.items():
            if kinds.count(StopKind.PICKUP) > 1 or kinds.count(StopKind.DELIVERY) > 1:
                raise ValueError(f"订单 {order_id} 在路线中重复")
            if kinds == [StopKind.DELIVERY, StopKind.PICKUP]:
                raise ValueError(f"订单 {order_id} 必须先取后送")
        if len(seen) != self.active_orders:
            raise ValueError("active_orders 必须等于路线中未送达订单种数")

    @property
    def remaining_capacity(self) -> int:
        return self.capacity - self.active_orders
