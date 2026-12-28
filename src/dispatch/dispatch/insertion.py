"""路线时间表与内层插入（FR-04/FR-05，算法设计 v0.1）。"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass

from dispatch.contracts import CostBreakdown, CostPolicy, InsertionOption
from dispatch.domain.models import Order, RiderView, Stop, StopKind
from dispatch.domain.network import CongestionSnapshot, RoadNetwork


class RouteUnreachable(ValueError):
    """路线中存在不可达的相邻停靠点。"""


@dataclass(frozen=True, slots=True)
class RouteSchedule:
    arrivals: tuple[float, ...]
    service_starts: tuple[float, ...]
    deliveries: Mapping[int, float]
    total_distance_m: float
    total_wait_s: float
    total_tardiness_s: float


def evaluate_route(
    network: RoadNetwork,
    snapshot: CongestionSnapshot,
    start_node: int,
    start_time: float,
    stops: tuple[Stop, ...] | list[Stop],
    orders: Mapping[int, Order],
    predictions: Mapping[int, float] | None = None,
) -> RouteSchedule | None:
    """按冻结快照计算一条停靠序列的到达/服务/送达时间与成本原始量。

    `predictions=None` 表示基础信息条件（不预测出餐，等餐恒为 0）。
    路径不可达返回 None；其他输入错误照常抛出。
    """
    current_node = start_node
    current_time = float(start_time)
    total_distance = 0.0
    total_wait = 0.0
    total_tardiness = 0.0
    arrivals: list[float] = []
    service_starts: list[float] = []
    deliveries: dict[int, float] = {}
    for stop in stops:
        metrics = network.travel_metrics(current_node, stop.node, snapshot)
        if metrics is None:
            return None
        travel_time_s, distance_m = metrics
        current_time += travel_time_s
        total_distance += distance_m
        current_node = stop.node
        arrival = current_time
        arrivals.append(arrival)
        if stop.kind is StopKind.PICKUP:
            ready = None if predictions is None else predictions.get(stop.order_id)
            if ready is not None and ready > arrival:
                total_wait += ready - arrival
                current_time = ready
            service_starts.append(current_time)
        else:
            if stop.order_id not in orders:
                raise KeyError(f"路线含未知订单 {stop.order_id}")
            order = orders[stop.order_id]
            deliveries[stop.order_id] = arrival
            total_tardiness += max(0.0, arrival - order.promised_at)
            service_starts.append(arrival)
    return RouteSchedule(
        arrivals=tuple(arrivals),
        service_starts=tuple(service_starts),
        deliveries=deliveries,
        total_distance_m=total_distance,
        total_wait_s=total_wait,
        total_tardiness_s=total_tardiness,
    )


def enumerate_insertions(
    *,
    network: RoadNetwork,
    snapshot: CongestionSnapshot,
    rider: RiderView,
    new_order: Order,
    order_index: Mapping[int, Order],
    policy: CostPolicy,
    predicted_ready_at: Mapping[int, float] | None = None,
) -> list[InsertionOption]:
    """穷举新订单在某骑手路线上的全部可行插入位置并返回原始成本候选。

    - k 个全未取在途订单的路线长度 m=2k，未锁定位置数为 C(m+2,2)=C(2k+2,2)：
      k=2→15，k=3→28，k=4→45（AC-05-1）。
    - locked_prefix=1 时不把新单插到当前在途/等餐目标之前。
    - 路网不可达的位置被剔除；无可行位置返回空列表。
    """
    if new_order.order_id in {s.order_id for s in rider.route}:
        raise ValueError(f"订单 {new_order.order_id} 已在骑手 {rider.rider_id} 路线上")
    if rider.remaining_capacity <= 0:
        return []
    orders: dict[int, Order] = dict(order_index)
    orders[new_order.order_id] = new_order
    predictions = predicted_ready_at if policy.use_prediction else None
    baseline = evaluate_route(
        network,
        snapshot,
        rider.start_node,
        rider.start_time,
        rider.route,
        orders,
        predictions,
    )
    if baseline is None:
        return []
    pickup_stop = Stop(new_order.order_id, StopKind.PICKUP, new_order.pickup_node)
    delivery_stop = Stop(new_order.order_id, StopKind.DELIVERY, new_order.dropoff_node)
    direct = evaluate_route(
        network,
        snapshot,
        rider.start_node,
        rider.start_time,
        [pickup_stop, delivery_stop],
        orders,
        predictions,
    )
    if direct is None or new_order.order_id not in direct.deliveries:
        return []  # 新单自身不可达

    existing = rider.route
    m = len(existing)
    existing_ids = {s.order_id for s in existing}
    candidates: list[tuple[int, int, list[Stop]]] = []
    for p in range(m + 2):
        if p < rider.locked_prefix:
            continue
        for q in range(p + 1, m + 2):
            candidate_stops: list[Stop] = []
            old_index = 0
            for pos in range(m + 2):
                if pos == p:
                    candidate_stops.append(pickup_stop)
                elif pos == q:
                    candidate_stops.append(delivery_stop)
                else:
                    candidate_stops.append(existing[old_index])
                    old_index += 1
            if old_index != m:  # pragma: no cover - construction invariant
                raise AssertionError("插入序列构造错误")
            candidates.append((p, q, candidate_stops))

    if (
        policy.pruning.enabled
        and len(candidates) > policy.pruning.max_candidates_per_rider
    ):
        candidates = _prune_by_distance(
            network=network,
            snapshot=snapshot,
            rider=rider,
            new_order=new_order,
            existing=existing,
            candidates=candidates,
            limit=policy.pruning.max_candidates_per_rider,
        )

    options: list[InsertionOption] = []
    for p, q, candidate_stops in candidates:
        candidate = evaluate_route(
            network,
            snapshot,
            rider.start_node,
            rider.start_time,
            candidate_stops,
            orders,
            predictions,
        )
        if candidate is None:
            continue
        # 各分量（原始量）
        mileage = max(0.0, candidate.total_distance_m - baseline.total_distance_m)
        direct_new_delivery = direct.deliveries[new_order.order_id]
        candidate_new_delivery = candidate.deliveries[new_order.order_id]
        new_order_delay = max(0.0, candidate_new_delivery - direct_new_delivery)
        existing_delay = sum(
            max(0.0, candidate.deliveries[oid] - baseline.deliveries[oid])
            for oid in existing_ids
        )
        slack_loss = new_order_delay + existing_delay
        waiting_delta = (
            candidate.total_wait_s - baseline.total_wait_s if policy.use_prediction else 0.0
        )
        sla_penalty = (
            max(0.0, candidate.total_tardiness_s - baseline.total_tardiness_s)
            if policy.use_sla
            else 0.0
        )
        options.append(
            InsertionOption(
                rider_id=rider.rider_id,
                route=tuple(candidate_stops),
                pickup_index=p,
                dropoff_index=q,
                cost=CostBreakdown(mileage, slack_loss, waiting_delta, sla_penalty),
                delivery_time_new=candidate_new_delivery,
                total_wait_s=candidate.total_wait_s,
                total_tardiness_s=candidate.total_tardiness_s,
            )
        )
    return options


def _prune_by_distance(
    *,
    network: RoadNetwork,
    snapshot: CongestionSnapshot,
    rider: RiderView,
    new_order: Order,
    existing: tuple[Stop, ...] | list[Stop],
    candidates: list[tuple[int, int, list[Stop]]],
    limit: int,
) -> list[tuple[int, int, list[Stop]]]:
    """候选剪枝：按增量路线里程近似排序，保留前 limit 个插入位置。

    先用骑手起点、既有停靠点与新取/送点之间的两两距离算出每个候选的总里程
    （不计算时间表与等餐），再只对里程最小的 limit 个候选做完整时间表评估。
    剪枝只在显式配置 `PruningConfig(enabled=True)` 时启用；是否损失决策质量由
    E3 遗憾率测量。
    """
    nodes = [rider.start_node] + [s.node for s in existing]
    nodes.extend([new_order.pickup_node, new_order.dropoff_node])
    unique_nodes = list(dict.fromkeys(nodes))
    pair_distance: dict[tuple[int, int], float | None] = {}
    for u in unique_nodes:
        for v in unique_nodes:
            metrics = network.travel_metrics(u, v, snapshot)
            pair_distance[(u, v)] = None if metrics is None else metrics[1]

    ranked: list[tuple[float, int, int, list[Stop]]] = []
    for p, q, stops in candidates:
        total = 0.0
        previous = rider.start_node
        for stop in stops:
            distance = pair_distance.get((previous, stop.node))
            if distance is None:
                break
            total += distance
            previous = stop.node
        else:
            ranked.append((total, p, q, stops))
    ranked.sort(key=lambda item: (item[0], item[1], item[2]))
    return [(p, q, stops) for _, p, q, stops in ranked[:limit]]
