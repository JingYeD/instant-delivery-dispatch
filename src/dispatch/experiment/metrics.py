"""K1–K8 运行指标计算（K1–K7 业务结果，K8 决策耗时；口径见指标字典 v0.1）。

未确认口径采用暂定值并在输出中保留原始计数，方便评审后重算：
- K1 分母 = DELIVERED + TIMED_OUT（不含取消、未完成）；
- K2 = 已送达(含超时送达)的 created→delivered 时长，线性插值 P95；
- K3 = 仅取正的等餐样本均值；
- K4 = 无载（onboard 为空）里程 / 总行驶里程；
- K5 = 按送达节点划分 region_side×region_side 区域的准时率基尼系数；
- K6 = 已交付订单的平均改派次数（仅当策略启用改派时可能非 0）；
- K7 = 超时归因的暂定规则（出餐延误→运力不足→决策失误）。
"""

from __future__ import annotations

import json
import math
from collections import defaultdict
from typing import cast

from dispatch.domain.models import OrderState
from dispatch.simulation.result import OrderRecord, SimulationResult

COMPLETED_STATES = frozenset({OrderState.DELIVERED, OrderState.TIMED_OUT})


def percentile(values: list[float], q: float) -> float | None:
    """线性插值分位数（与 numpy.percentile 默认方法一致）；q∈[0,100]。"""
    if not values:
        return None
    if not 0 <= q <= 100:
        raise ValueError("q 必须在 [0,100]")
    ordered = sorted(values)
    if len(ordered) == 1:
        return ordered[0]
    pos = (len(ordered) - 1) * q / 100.0
    lo = int(math.floor(pos))
    hi = int(math.ceil(pos))
    if lo == hi:
        return ordered[lo]
    frac = pos - lo
    return ordered[lo] * (1 - frac) + ordered[hi] * frac


def _gini(values: list[float]) -> float | None:
    if not values:
        return None
    if len(values) == 1:
        return 0.0
    mean = sum(values) / len(values)
    if mean <= 0:
        return 0.0
    total_diff = 0.0
    for x in values:
        for y in values:
            total_diff += abs(x - y)
    return total_diff / (2.0 * len(values) * len(values) * mean)


def _region_of(node: int, network_size: int, region_side: int) -> int:
    row, col = divmod(node, network_size)
    rr = row * region_side // network_size
    cc = col * region_side // network_size
    return rr * region_side + cc


def _timeout_category(record: OrderRecord, dispatch_interval_s: float) -> str:
    """K7 暂定判定顺序（Q-008 待确认）："""
    delivered = record.delivered_at if record.delivered_at is not None else record.order.promised_at
    picked = record.picked_up_at if record.picked_up_at is not None else delivered
    # 1) 即使骑手在真实出餐时刻立即取到餐，按该订单实际取后行程仍会迟到 → 出餐延误
    if record.true_ready_at + max(0.0, delivered - picked) > record.order.promised_at:
        return "meal_delay"
    # 2) 从到单至首次接单等待超过一个完整派单周期 → 视为运力不足（暂定）
    assigned = (
        record.first_assigned_at
        if record.first_assigned_at is not None
        else record.assigned_at
    )
    if assigned is None or assigned - record.order.created_at > dispatch_interval_s + 1e-9:
        return "capacity_shortage"
    # 3) 其余：有运力、出餐也来得及，但指派/路径造成迟到
    return "decision_error"


def compute_metrics(result: SimulationResult) -> dict[str, object]:
    orders = result.orders
    delivered = [r for r in orders if r.state in COMPLETED_STATES]
    on_time = [r for r in delivered if r.state is OrderState.DELIVERED]
    timed_out = [r for r in delivered if r.state is OrderState.TIMED_OUT]
    cancelled = [r for r in orders if r.state is OrderState.CANCELLED]
    unfinished = [r for r in orders if r.state not in COMPLETED_STATES | {OrderState.CANCELLED}]

    k1 = (len(on_time) / len(delivered)) if delivered else None
    durations = [
        r.delivered_at - r.order.created_at for r in delivered if r.delivered_at is not None
    ]
    k2 = percentile(durations, 95.0)
    positive_waits = [r.waiting_s for r in orders if r.waiting_s > 0]
    k3 = sum(positive_waits) / len(positive_waits) if positive_waits else None
    k4 = result.empty_distance_m / result.total_distance_m if result.total_distance_m > 0 else None

    network_size = int(cast(int, result.extra.get("network_size", 60)))
    region_side = int(cast(int, result.extra.get("region_side", 4)))
    by_region: dict[int, list[OrderRecord]] = defaultdict(list)
    for rec in delivered:
        by_region[_region_of(rec.order.dropoff_node, network_size, region_side)].append(rec)
    region_rates = [
        sum(1 for r in recs if r.state is OrderState.DELIVERED) / len(recs)
        for recs in by_region.values()
        if recs
    ]
    k5 = _gini(region_rates)

    k6 = sum(r.reassign_count for r in delivered) / len(delivered) if delivered else None

    dispatch_interval = float(cast(float, result.extra.get("dispatch_interval_s", 300.0)))
    attribution = {"meal_delay": 0, "capacity_shortage": 0, "decision_error": 0}
    for rec in timed_out:
        attribution[_timeout_category(rec, dispatch_interval)] += 1
    total_timeout = len(timed_out)
    k7_shares: dict[str, float] = {
        key: (value / total_timeout if total_timeout else 0.0) for key, value in attribution.items()
    }

    lat = sorted(result.decision_latencies_s)
    k8_max = max(lat) if lat else None
    k8_mean = sum(lat) / len(lat) if lat else None
    k8_p95 = percentile(lat, 95.0)
    cache_hit_rate = result.cache.hit_rate

    return {
        "K1_on_time_rate": k1,
        "K2_p95_delivery_s": k2,
        "K3_mean_positive_wait_s": k3,
        "K4_empty_mileage_rate": k4,
        "K5_regional_gini": k5,
        "K6_mean_reassignment": k6,
        "K7_timeout_attribution_counts": dict(attribution),
        "K7_timeout_attribution_shares": k7_shares,
        "K8_max_decision_s": k8_max,
        "K8_mean_decision_s": k8_mean,
        "K8_p95_decision_s": k8_p95,
        "cache_hit_rate": cache_hit_rate,
        "total_orders": len(orders),
        "delivered_count": len(delivered),
        "on_time_count": len(on_time),
        "timed_out_count": len(timed_out),
        "cancelled_count": len(cancelled),
        "unfinished_count": len(unfinished),
        "positive_wait_samples": len(positive_waits),
        "delivered_duration_samples": len(durations),
        "decision_sample_count": len(lat),
        "total_distance_m": result.total_distance_m,
        "empty_distance_m": result.empty_distance_m,
        "avg_delivery_s": (sum(durations) / len(durations)) if durations else None,
        "mean_reassignment": k6,
        "timeout_total": total_timeout,
    }


def canonical_metrics_json(metrics: dict[str, object]) -> str:
    """K9 复现性比对用：排序键、固定浮点表示、无 NaN。"""
    return json.dumps(
        metrics, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False
    )


def metrics_digest(metrics: dict[str, object]) -> str:
    import hashlib

    return hashlib.sha256(canonical_metrics_json(metrics).encode("utf-8")).hexdigest()


NONDETERMINISTIC_KEYS = frozenset(
    {"K8_max_decision_s", "K8_mean_decision_s", "K8_p95_decision_s", "cache_hit_rate"}
)


def deterministic_metrics(metrics: dict[str, object]) -> dict[str, object]:
    """K9 复现性比对视图：排除墙钟耗时与缓存命中率（它们不属于确定性结果）。"""
    return {k: v for k, v in metrics.items() if k not in NONDETERMINISTIC_KEYS}
