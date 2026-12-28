"""离散事件仿真引擎（FR-08，暂定模型见 docs/03-设计/领域模型与架构-v0.1.md）。

事件全部走最小堆，tie-break = (time, priority, schedule_seq)。策略只在 dispatch_tick 被调用，
只能看到 DecisionContext；真实出餐、取消、未来订单等真值仅引擎内部使用。
"""

from __future__ import annotations

import math
import time as _wallclock
from dataclasses import dataclass, field, replace
from heapq import heappop, heappush

from dispatch.contracts import (
    Assignment,
    DecisionContext,
    DispatchDecision,
    InfoLevel,
)
from dispatch.dispatch.strategies import DEFAULT_REGISTRY, Strategy, StrategyRegistry
from dispatch.domain.models import (
    Order,
    OrderState,
    RiderSpec,
    RiderStatus,
    RiderView,
    Stop,
    StopKind,
    transition_order,
)
from dispatch.simulation.result import (
    CacheSnapshot,
    DispatchRecord,
    Event,
    OrderRecord,
    SimulationResult,
)
from dispatch.simulation.scenario import Scenario, travel_noise_stream

_EVENT_PRIORITY: dict[str, int] = {
    "order_arrived": 0,
    "order_cancelled": 1,
    "rider_arrived": 2,
    "pickup_ready": 3,
    "dispatch_tick": 4,
}


@dataclass(slots=True)
class _RiderRuntime:
    spec: RiderSpec
    position_node: int
    route: list[Stop] = field(default_factory=list)
    active_orders: int = 0
    onboard: set[int] = field(default_factory=set)
    status: RiderStatus = RiderStatus.IDLE
    leg_origin: int = 0
    leg_departure_time: float = 0.0
    leg_token: int = 0
    legs_started: int = 0
    wait_arrival_at: float | None = None


def _is_assignment_for_order(assignment: Assignment, order: Order) -> bool:
    return assignment.order_id == order.order_id


class SimulationEngine:
    """一次运行。构造后调用 run()；Scenario 可被多次使用，每次 run 会清空路网缓存。"""

    def __init__(
        self,
        scenario: Scenario,
        strategy: str | Strategy,
        *,
        epsilon: float = 0.0,
        registry: StrategyRegistry | None = None,
    ) -> None:
        if epsilon < 0:
            raise ValueError("epsilon 不能为负")
        self.scenario = scenario
        self.config = scenario.config
        self.epsilon = float(epsilon)
        if isinstance(strategy, str):
            reg = registry or DEFAULT_REGISTRY
            self.strategy: Strategy = reg.create(strategy)
        else:
            self.strategy = strategy
        self.name = self.strategy.name
        self.network = scenario.network
        self._noise = travel_noise_stream(scenario)
        self._truth = {item.order.order_id: item for item in scenario.orders}
        self._records: dict[int, OrderRecord] = {
            item.order.order_id: OrderRecord(
                order=item.order,
                true_ready_at=item.true_ready_at,
                cancel_at=item.cancel_at,
            )
            for item in scenario.orders
        }
        self._runtimes: list[_RiderRuntime] = [
            _RiderRuntime(spec=rider, position_node=rider.start_node) for rider in scenario.riders
        ]
        self._arrived: set[int] = set()
        self._pending: set[int] = set()
        self._heap: list[tuple[float, int, int, str, int | None, int | None, int]] = []
        self._next_seq = 0
        self._events: list[Event] = []
        self._event_seq = 0
        self._dispatch_records: list[DispatchRecord] = []
        self._latencies: list[float] = []
        self.now = 0.0
        self.total_distance_m = 0.0
        self.empty_distance_m = 0.0
        self._started = False
        self._schedule_initial_events()

    # ------------------------------------------------------------------ setup
    def _schedule(
        self,
        at: float,
        kind: str,
        *,
        rider_id: int | None = None,
        order_id: int | None = None,
        token: int = 0,
    ) -> None:
        seq = self._next_seq
        self._next_seq += 1
        heappush(
            self._heap,
            (at, _EVENT_PRIORITY[kind], seq, kind, rider_id, order_id, token),
        )

    def _schedule_initial_events(self) -> None:
        cfg = self.config
        for truth in self.scenario.orders:
            self._schedule(truth.order.created_at, "order_arrived", order_id=truth.order.order_id)
            if truth.cancel_at is not None:
                self._schedule(truth.cancel_at, "order_cancelled", order_id=truth.order.order_id)
        end_tick = cfg.horizon_s + cfg.drain_s
        n_ticks = max(1, int(math.floor(end_tick / cfg.dispatch_interval_s)))
        for k in range(1, n_ticks + 1):
            self._schedule(k * cfg.dispatch_interval_s, "dispatch_tick")

    def _log(
        self,
        *,
        kind: str,
        order_id: int | None = None,
        rider_id: int | None = None,
        payload: tuple[tuple[str, object], ...] = (),
    ) -> None:
        self._events.append(Event(self._event_seq, self.now, kind, order_id, rider_id, payload))
        self._event_seq += 1

    # ------------------------------------------------------------------ run
    @property
    def is_finished(self) -> bool:
        return not self._heap

    @property
    def pending_event_count(self) -> int:
        return len(self._heap)

    def advance(self, max_events: int | None = None) -> int:
        """处理至多 max_events 个事件后暂停并返回处理数；再次调用即继续。

        max_events=None 跑到事件堆为空。暂停/继续不重建状态，因此与一次跑完等价。
        """
        if max_events is not None and max_events < 0:
            raise ValueError("max_events 不能为负")
        if not self._started:
            # 同一 Scenario 内距离表与路径缓存可跨策略复用（纯路网事实）；只重置统计计数。
            self.network.reset_stats()
            self._started = True
        processed = 0
        while self._heap and (max_events is None or processed < max_events):
            at, _, _, kind, rider_id, order_id, token = heappop(self._heap)
            processed += 1
            self.now = at
            if kind == "order_arrived":
                assert order_id is not None
                self._handle_order_arrived(order_id)
            elif kind == "order_cancelled":
                assert order_id is not None
                self._handle_order_cancelled(order_id)
            elif kind == "dispatch_tick":
                self._handle_dispatch_tick()
            elif kind == "rider_arrived":
                assert rider_id is not None
                self._handle_rider_arrived(rider_id, token)
            elif kind == "pickup_ready":
                assert rider_id is not None and order_id is not None
                self._handle_pickup_ready(rider_id, order_id, token)
            else:  # pragma: no cover
                raise AssertionError(f"未知事件 {kind}")
        return processed

    def result(self) -> SimulationResult:
        """导出当前（或最终）状态的结果快照；不改变引擎运行状态。"""
        stats = self.network.cache_stats()
        return SimulationResult(
            strategy=self.name,
            seed=self.config.seed,
            epsilon=self.epsilon,
            end_time=self.now,
            orders=tuple(self._records[oid].copy() for oid in sorted(self._records)),
            events=tuple(self._events),
            dispatch_records=tuple(self._dispatch_records),
            decision_latencies_s=tuple(self._latencies),
            total_distance_m=self.total_distance_m,
            empty_distance_m=self.empty_distance_m,
            cache=CacheSnapshot(
                stats.hits, stats.misses, stats.evictions, stats.size, stats.max_entries
            ),
            extra={
                "region_side": self.config.region_side,
                "network_size": self.config.network_size,
                "dispatch_interval_s": self.config.dispatch_interval_s,
                "horizon_s": self.config.horizon_s,
                "capacity": self.config.rider_capacity,
                "rider_start_nodes": tuple(r.start_node for r in self.scenario.riders),
                "rider_capacity": self.config.rider_capacity,
                "reassignment": bool(self.strategy.policy.reassignment),
            },
        )

    def run(self) -> SimulationResult:
        self.advance()
        return self.result()

    # ------------------------------------------------------------------ state
    def _transition(
        self,
        record: OrderRecord,
        target: OrderState,
        at: float,
        reason: str,
        *,
        rider_id: int | None = None,
        extra: tuple[tuple[str, object], ...] = (),
    ) -> None:
        previous = record.state
        transition_order(previous, target)  # 非法迁移抛 InvalidTransitionError
        record.state = target
        self._log(
            kind=f"order_{target.value}",
            order_id=record.order_id,
            rider_id=rider_id,
            payload=(("from", previous.value), ("to", target.value), ("reason", reason), *extra),
        )

    def _handle_order_arrived(self, order_id: int) -> None:
        record = self._records[order_id]
        if record.state is not OrderState.PENDING:  # pragma: no cover - scenario invariant
            raise AssertionError("order_arrived 只能用于待派新单")
        self._arrived.add(order_id)
        self._pending.add(order_id)
        self._log(
            kind="order_arrived",
            order_id=order_id,
            payload=(
                ("created_at", record.order.created_at),
                ("promised_at", record.order.promised_at),
                ("pickup_node", record.order.pickup_node),
                ("dropoff_node", record.order.dropoff_node),
            ),
        )

    def _handle_order_cancelled(self, order_id: int) -> None:
        record = self._records[order_id]
        # 暂定：取货前取消；本简化实现只接受尚未派出的订单，已派单取消事件被忽略。
        if record.state is OrderState.PENDING:
            self._pending.discard(order_id)
            self._transition(record, OrderState.CANCELLED, self.now, "customer_cancelled")
        else:
            self._log(
                kind="cancellation_ignored",
                order_id=order_id,
                payload=(("state", record.state.value),),
            )

    # ------------------------------------------------------------------ context
    def _rider_view(self, rider: _RiderRuntime, now: float) -> RiderView:
        if rider.status is RiderStatus.IDLE:
            if rider.active_orders != 0 or rider.route:
                raise AssertionError("idle 骑手不应有未完成路线")
            return RiderView(
                rider_id=rider.spec.rider_id,
                start_node=rider.position_node,
                start_time=now,
                route=(),
                capacity=rider.spec.capacity,
                active_orders=0,
                locked_prefix=0,
            )
        if rider.status is RiderStatus.MOVING:
            return RiderView(
                rider_id=rider.spec.rider_id,
                start_node=rider.leg_origin,
                start_time=rider.leg_departure_time,
                route=tuple(rider.route),
                capacity=rider.spec.capacity,
                active_orders=rider.active_orders,
                locked_prefix=1,
            )
        # WAITING_PICKUP：位于当前取货点，路线首项为正在等待的 pickup。
        if rider.wait_arrival_at is None:  # pragma: no cover
            raise AssertionError("等待取餐缺少到达时刻")
        return RiderView(
            rider_id=rider.spec.rider_id,
            start_node=rider.position_node,
            start_time=rider.wait_arrival_at,
            route=tuple(rider.route),
            capacity=rider.spec.capacity,
            active_orders=rider.active_orders,
            locked_prefix=1,
        )

    def _predictions(self) -> dict[int, float]:
        predictions: dict[int, float] = {}
        if self.strategy.policy.use_prediction:
            for oid in self._arrived:
                record = self._records[oid]
                if record.state in (OrderState.PENDING, OrderState.ASSIGNED):
                    predictions[oid] = self.scenario.predicted_ready_at(
                        self._truth[oid], self.epsilon
                    )
        return predictions

    def _build_context(self, now: float) -> DecisionContext:
        pending = tuple(self._records[oid].order for oid in sorted(self._pending))
        order_index = {oid: self._records[oid].order for oid in sorted(self._arrived)}
        riders = tuple(self._rider_view(r, now) for r in self._runtimes)
        enhanced = self.strategy.policy.use_prediction
        return DecisionContext(
            now=now,
            network=self.network,
            snapshot=self.scenario.snapshot_at(now),
            info_level=InfoLevel.ENHANCED if enhanced else InfoLevel.BASIC,
            orders=pending,
            order_index=order_index,
            riders=riders,
            predicted_ready_at=self._predictions(),
            sla_enabled=bool(self.strategy.policy.use_sla),
        )

    def _build_reassignment_context(self, now: float, record: OrderRecord) -> DecisionContext:
        """为“已派未取”订单构造单订单上下文：把该订单从原骑手路线视图中移除。

        策略看到的是“如果这个订单现在还没派，会派给谁”，从而可以判断是否值得改派。
        """
        old_rider_id = record.assigned_rider
        riders: list[RiderView] = []
        for runtime in self._runtimes:
            view = self._rider_view(runtime, now)
            if runtime.spec.rider_id == old_rider_id:
                view = replace(
                    view,
                    route=tuple(s for s in view.route if s.order_id != record.order_id),
                    active_orders=view.active_orders - 1,
                )
            riders.append(view)
        enhanced = self.strategy.policy.use_prediction
        return DecisionContext(
            now=now,
            network=self.network,
            snapshot=self.scenario.snapshot_at(now),
            info_level=InfoLevel.ENHANCED if enhanced else InfoLevel.BASIC,
            orders=(record.order,),
            order_index={oid: self._records[oid].order for oid in sorted(self._arrived)},
            riders=tuple(riders),
            predicted_ready_at=self._predictions(),
            sla_enabled=bool(self.strategy.policy.use_sla),
        )

    # ------------------------------------------------------------------ dispatch
    def _handle_dispatch_tick(self) -> None:
        self._pending = {
            oid for oid in self._pending if self._records[oid].state is OrderState.PENDING
        }
        reassign_enabled = self.strategy.policy.reassignment
        self._log(
            kind="dispatch_tick",
            payload=(
                ("pending_count", len(self._pending)),
                ("reassignment", reassign_enabled),
            ),
        )
        now = self.now
        if self._pending:
            context = self._build_context(now)
            decision = self._decide(context)
            self._dispatch_records.append(DispatchRecord(now, self.name, decision))
            self._apply_decisions(decision, now)
        if reassign_enabled:
            self._run_reassignment_pass(now)

    def _decide(self, context: DecisionContext) -> DispatchDecision:
        started = _wallclock.perf_counter()
        decision = self.strategy.decide(context)
        self._latencies.append(_wallclock.perf_counter() - started)
        self._validate_decision(decision, context)
        return decision

    # ---------------------------------------------------------------- reassignment
    @staticmethod
    def _pickup_index(route: list[Stop] | tuple[Stop, ...], order_id: int) -> int | None:
        for index, stop in enumerate(route):
            if stop.order_id == order_id and stop.kind is StopKind.PICKUP:
                return index
        return None

    @staticmethod
    def _locked_prefix(rider: _RiderRuntime) -> int:
        if rider.status is RiderStatus.MOVING or rider.status is RiderStatus.WAITING_PICKUP:
            return 1
        return 0

    def _run_reassignment_pass(self, now: float) -> None:
        """对“已派未取且取货未被锁定”的订单逐个重估，策略选到别的骑手就改派。"""
        candidates: list[OrderRecord] = []
        for oid in sorted(self._records):
            record = self._records[oid]
            if record.state is not OrderState.ASSIGNED or record.assigned_rider is None:
                continue
            if record.assigned_at is None:
                continue
            # 至少间隔一个完整派单周期再重估，避免同一周期内反复抖动
            if now - record.assigned_at < self.config.dispatch_interval_s - 1e-9:
                continue
            rider = self._runtimes[record.assigned_rider]
            pickup_index = self._pickup_index(rider.route, oid)
            if pickup_index is None:  # pragma: no cover - ASSIGNED 状态不变量
                raise AssertionError("ASSIGNED 订单不在骑手路线中")
            if pickup_index < self._locked_prefix(rider):
                continue  # 正在驶向/等待该订单取货，不能中途改派
            candidates.append(record)
        for record in candidates:
            self._try_reassign(record, now)

    def _try_reassign(self, record: OrderRecord, now: float) -> None:
        old_rider_id = record.assigned_rider
        if old_rider_id is None or record.state is not OrderState.ASSIGNED:
            return
        old_rider = self._runtimes[old_rider_id]
        pickup_index = self._pickup_index(old_rider.route, record.order_id)
        if pickup_index is None or pickup_index < self._locked_prefix(old_rider):
            return
        context = self._build_reassignment_context(now, record)
        started = _wallclock.perf_counter()
        decision = self.strategy.decide(context)
        elapsed = _wallclock.perf_counter() - started
        self._validate_decision(decision, context)
        assignment = decision.decisions[0]
        new_rider_id = assignment.rider_id
        if new_rider_id is None or new_rider_id == old_rider_id:
            return  # 策略认为保持原骑手即可（不做路线微调，也不计 K8 样本）
        if assignment.route_after is None or assignment.pickup_index is None:
            raise ValueError("改派结果缺少 route_after/pickup_index/dropoff_index")
        # 1) 从原骑手路线与占用中移除：ASSIGNED -> PENDING
        old_rider.route = [s for s in old_rider.route if s.order_id != record.order_id]
        old_rider.active_orders -= 1
        self._transition(
            record,
            OrderState.PENDING,
            now,
            "reassign",
            rider_id=old_rider_id,
            extra=(("reassigned_from", old_rider_id),),
        )
        # 2) 按策略给出的 route_after 加入新骑手路线：PENDING -> ASSIGNED
        new_rider = self._runtimes[new_rider_id]
        new_route = tuple(assignment.route_after)
        self._validate_route_after(tuple(new_rider.route), new_route, assignment, record.order)
        if new_rider.active_orders + 1 > new_rider.spec.capacity:
            raise AssertionError("改派导致骑手超容量")
        new_rider.route = list(new_route)
        new_rider.active_orders += 1
        record.assigned_rider = new_rider_id
        record.assigned_at = now
        record.reassign_count += 1
        self._transition(
            record,
            OrderState.ASSIGNED,
            now,
            "reassign",
            rider_id=new_rider_id,
            extra=(
                ("score", assignment.score),
                ("reassigned_from", old_rider_id),
                ("reassign_count", record.reassign_count),
            ),
        )
        self._latencies.append(elapsed)
        explained = replace(assignment, reason=f"reassign:{assignment.reason}")
        self._dispatch_records.append(
            DispatchRecord(
                now,
                self.name,
                DispatchDecision(self.name, (explained,), decision.elapsed_s),
            )
        )
        # 新骑手若空闲则立即出发；原骑手的当前锁定行程不变
        for rider in self._runtimes:
            if rider.status is RiderStatus.IDLE and rider.route:
                self._start_next_leg(rider, now)

    def _validate_decision(self, decision: DispatchDecision, context: DecisionContext) -> None:
        ids = [a.order_id for a in decision.decisions]
        expected = [o.order_id for o in context.orders]
        if len(ids) != len(set(ids)) or set(ids) != set(expected):
            raise ValueError(
                f"策略 {self.name} 的决策必须对每个待派订单恰好给出一项；"
                f"expected={expected}, got={ids}"
            )

    def _apply_decisions(self, decision: DispatchDecision, now: float) -> None:
        for assignment in sorted(decision.decisions, key=lambda a: a.order_id):
            record = self._records[assignment.order_id]
            if assignment.rider_id is None:
                continue
            if record.state is not OrderState.PENDING:
                raise AssertionError("只能对 PENDING 订单应用新指派")
            if assignment.route_after is None or assignment.pickup_index is None:
                raise ValueError("已指派结果缺少 route_after/pickup_index/dropoff_index")
            rider = self._runtimes[assignment.rider_id]
            old_route = tuple(rider.route)
            new_route = tuple(assignment.route_after)
            self._validate_route_after(old_route, new_route, assignment, record.order)
            if rider.active_orders + 1 > rider.spec.capacity:
                raise AssertionError("指派导致骑手超容量")
            rider.route = list(new_route)
            rider.active_orders += 1
            record.assigned_rider = rider.spec.rider_id
            if record.first_assigned_at is None:
                record.first_assigned_at = now
            record.assigned_at = now
            self._transition(
                record,
                OrderState.ASSIGNED,
                now,
                "dispatch",
                rider_id=rider.spec.rider_id,
                extra=(("score", assignment.score),),
            )
        # 新指派的空闲骑手现在出发；行驶中/等餐中的骑手当前目标不变，沿用已排事件。
        for rider in self._runtimes:
            if rider.status is RiderStatus.IDLE and rider.route:
                self._start_next_leg(rider, now)
        self._pending = {
            oid for oid in self._pending if self._records[oid].state is OrderState.PENDING
        }

    @staticmethod
    def _validate_route_after(
        old_route: tuple[Stop, ...],
        new_route: tuple[Stop, ...],
        assignment: Assignment,
        order: Order,
    ) -> None:
        if len(new_route) != len(old_route) + 2:
            raise ValueError("route_after 长度必须比旧路线多 2 个停靠点")
        pickup_index = assignment.pickup_index
        dropoff_index = assignment.dropoff_index
        if pickup_index is None or dropoff_index is None:
            raise ValueError("缺少 pickup_index/dropoff_index")
        if not (0 <= pickup_index < dropoff_index < len(new_route)):
            raise ValueError("新订单 pickup/dropoff 下标非法")
        if tuple(s for s in new_route if s.order_id != order.order_id) != old_route:
            raise ValueError("route_after 改变了既有停靠点相对顺序")
        if new_route[pickup_index] != Stop(order.order_id, StopKind.PICKUP, order.pickup_node):
            raise ValueError("pickup_index 指向的停靠点不符")
        if new_route[dropoff_index] != Stop(order.order_id, StopKind.DELIVERY, order.dropoff_node):
            raise ValueError("dropoff_index 指向的停靠点不符")

    # ------------------------------------------------------------------ movement
    def _start_next_leg(self, rider: _RiderRuntime, at: float) -> None:
        rider.wait_arrival_at = None
        if not rider.route:
            rider.status = RiderStatus.IDLE
            rider.leg_origin = rider.position_node
            rider.leg_departure_time = at
            self._log(kind="rider_idle", rider_id=rider.spec.rider_id)
            return
        origin = rider.position_node
        target_stop = rider.route[0]
        snapshot = self.scenario.snapshot_at(at)
        metrics = self.network.travel_metrics(origin, target_stop.node, snapshot)
        if metrics is None:  # pragma: no cover - connected grid invariant
            raise RuntimeError(
                f"骑手 {rider.spec.rider_id} 的下一段不可达: {origin}->{target_stop.node}"
            )
        base_time_s, distance_m = metrics
        leg_no = rider.legs_started
        rider.legs_started += 1
        noise = self._noise.factor(rider.spec.rider_id, leg_no)
        actual_time = base_time_s * noise
        rider.status = RiderStatus.MOVING
        rider.leg_origin = origin
        rider.leg_departure_time = at
        rider.leg_token += 1
        self.total_distance_m += distance_m
        if not rider.onboard:
            self.empty_distance_m += distance_m
        self._log(
            kind="travel_started",
            rider_id=rider.spec.rider_id,
            order_id=target_stop.order_id,
            payload=(
                ("stop_kind", target_stop.kind.value),
                ("origin", origin),
                ("target", target_stop.node),
                ("distance_m", distance_m),
                ("base_time_s", base_time_s),
                ("noise", noise),
                ("actual_time_s", actual_time),
                ("leg_no", leg_no),
                ("snapshot_id", snapshot.snapshot_id),
            ),
        )
        self._schedule(
            at + actual_time,
            "rider_arrived",
            rider_id=rider.spec.rider_id,
            order_id=target_stop.order_id,
            token=rider.leg_token,
        )

    def _handle_rider_arrived(self, rider_id: int, token: int) -> None:
        rider = self._runtimes[rider_id]
        if rider.status is not RiderStatus.MOVING or rider.leg_token != token:
            return  # 过期事件（理论不发生，防御保留）
        if not rider.route:  # pragma: no cover
            raise AssertionError("行驶中的骑手没有下一停靠点")
        stop = rider.route[0]
        rider.position_node = stop.node
        self._log(
            kind="rider_arrived",
            rider_id=rider_id,
            order_id=stop.order_id,
            payload=(("stop_kind", stop.kind.value), ("node", stop.node)),
        )
        if stop.kind is StopKind.PICKUP:
            record = self._records[stop.order_id]
            record.pickup_arrival_at = self.now
            if record.true_ready_at > self.now:
                rider.status = RiderStatus.WAITING_PICKUP
                rider.wait_arrival_at = self.now
                self._schedule(
                    record.true_ready_at,
                    "pickup_ready",
                    rider_id=rider_id,
                    order_id=stop.order_id,
                    token=token,
                )
            else:
                self._complete_pickup(rider, record)
        else:
            self._complete_delivery(rider, self._records[stop.order_id])

    def _handle_pickup_ready(self, rider_id: int, order_id: int, token: int) -> None:
        rider = self._runtimes[rider_id]
        if rider.status is not RiderStatus.WAITING_PICKUP or rider.leg_token != token:
            return
        if not rider.route or rider.route[0].order_id != order_id:
            return
        self._complete_pickup(rider, self._records[order_id])

    def _complete_pickup(self, rider: _RiderRuntime, record: OrderRecord) -> None:
        if record.state is not OrderState.ASSIGNED:  # pragma: no cover
            raise AssertionError(f"取货前订单状态应为 ASSIGNED，实为 {record.state}")
        if not rider.route or rider.route[0].kind is not StopKind.PICKUP:
            raise AssertionError("取货时路线首项必须是 PICKUP")
        arrival = record.pickup_arrival_at if record.pickup_arrival_at is not None else self.now
        record.waiting_s = max(0.0, self.now - arrival)
        record.picked_up_at = self.now
        self._transition(
            record,
            OrderState.PICKED_UP,
            self.now,
            "meal_ready",
            rider_id=rider.spec.rider_id,
        )
        self._transition(
            record,
            OrderState.DELIVERING,
            self.now,
            "onboard",
            rider_id=rider.spec.rider_id,
            extra=(("pickup_arrival_at", arrival), ("waiting_s", record.waiting_s)),
        )
        rider.onboard.add(record.order_id)
        rider.route.pop(0)
        self._start_next_leg(rider, self.now)

    def _complete_delivery(self, rider: _RiderRuntime, record: OrderRecord) -> None:
        if record.state is not OrderState.DELIVERING:  # pragma: no cover
            raise AssertionError(f"送达前订单状态应为 DELIVERING，实为 {record.state}")
        if not rider.route or rider.route[0].kind is not StopKind.DELIVERY:
            raise AssertionError("送达时路线首项必须是 DELIVERY")
        record.delivered_at = self.now
        rider.onboard.discard(record.order_id)
        rider.route.pop(0)
        rider.active_orders -= 1
        if rider.active_orders < 0:  # pragma: no cover
            raise AssertionError("骑手 active_orders 变成负数")
        target = (
            OrderState.DELIVERED if self.now <= record.order.promised_at else OrderState.TIMED_OUT
        )
        self._transition(
            record,
            target,
            self.now,
            "on_time" if target is OrderState.DELIVERED else "late",
            rider_id=rider.spec.rider_id,
            extra=(
                ("delivered_at", self.now),
                ("promised_at", record.order.promised_at),
                ("slack_s", record.order.promised_at - self.now),
            ),
        )
        self._start_next_leg(rider, self.now)


def run_simulation(
    scenario: Scenario,
    strategy: str | Strategy,
    *,
    epsilon: float = 0.0,
    registry: StrategyRegistry | None = None,
) -> SimulationResult:
    return SimulationEngine(scenario, strategy, epsilon=epsilon, registry=registry).run()
