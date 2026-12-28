"""仿真运行结果的数据容器（Event / OrderRecord / DispatchRecord / RunResult）。"""

from __future__ import annotations

from dataclasses import dataclass, field

from dispatch.contracts import DispatchDecision
from dispatch.domain.models import Order, OrderState


@dataclass(frozen=True, slots=True)
class Event:
    """按实际执行顺序追加的事件记录。time 单调不减，seq 全局递增。"""

    seq: int
    time: float
    kind: str
    order_id: int | None = None
    rider_id: int | None = None
    payload: tuple[tuple[str, object], ...] = ()

    def data(self) -> dict[str, object]:
        return dict(self.payload)


@dataclass(slots=True)
class OrderRecord:
    """订单的仿真生命周期记录；最终指标从此计算。"""

    order: Order
    true_ready_at: float
    cancel_at: float | None = None
    state: OrderState = OrderState.PENDING
    assigned_rider: int | None = None
    assigned_at: float | None = None
    first_assigned_at: float | None = None
    pickup_arrival_at: float | None = None
    picked_up_at: float | None = None
    delivered_at: float | None = None
    waiting_s: float = 0.0
    reassign_count: int = 0

    @property
    def order_id(self) -> int:
        return self.order.order_id

    def copy(self) -> OrderRecord:
        return OrderRecord(
            order=self.order,
            true_ready_at=self.true_ready_at,
            cancel_at=self.cancel_at,
            state=self.state,
            assigned_rider=self.assigned_rider,
            assigned_at=self.assigned_at,
            first_assigned_at=self.first_assigned_at,
            pickup_arrival_at=self.pickup_arrival_at,
            picked_up_at=self.picked_up_at,
            delivered_at=self.delivered_at,
            waiting_s=self.waiting_s,
            reassign_count=self.reassign_count,
        )


@dataclass(frozen=True, slots=True)
class DispatchRecord:
    """一次派单周期内的决策留痕（含解释所需候选/成本）。"""

    time: float
    strategy: str
    decision: DispatchDecision


@dataclass(frozen=True, slots=True)
class CacheSnapshot:
    hits: int
    misses: int
    evictions: int
    size: int
    max_entries: int

    @property
    def hit_rate(self) -> float | None:
        total = self.hits + self.misses
        return None if total == 0 else self.hits / total


@dataclass(frozen=True, slots=True)
class SimulationResult:
    strategy: str
    seed: int
    epsilon: float
    end_time: float
    orders: tuple[OrderRecord, ...]
    events: tuple[Event, ...]
    dispatch_records: tuple[DispatchRecord, ...]
    decision_latencies_s: tuple[float, ...]
    total_distance_m: float
    empty_distance_m: float
    cache: CacheSnapshot
    extra: dict[str, object] = field(default_factory=dict)

    def order_by_id(self) -> dict[int, OrderRecord]:
        return {r.order_id: r for r in self.orders}
