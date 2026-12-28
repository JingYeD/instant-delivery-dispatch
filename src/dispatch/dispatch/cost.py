"""成本归一化与候选打分（FR-04，算法设计 v0.1 第 3 节）。"""

from __future__ import annotations

from collections.abc import Iterable, Sequence

from dispatch.contracts import CostPolicy, InsertionOption, ScoredOption


def _minmax_normalize(values: Sequence[float]) -> list[float]:
    if not values:
        return []
    lo = min(values)
    hi = max(values)
    span = hi - lo
    if span <= 1e-12:
        return [0.0] * len(values)
    return [(v - lo) / span for v in values]


def score_candidates(options: Sequence[InsertionOption], policy: CostPolicy) -> list[ScoredOption]:
    """对同一新订单的整个候选集逐分量 min-max 后加权归一，返回同序 ScoredOption。

    总分为 [0,1]（除以启用权重之和）。候选为空返回空表。
    """
    if not options:
        return []
    raw_components = [o.cost.as_tuple() for o in options]
    columns = [[row[k] for row in raw_components] for k in range(4)]
    normalized_cols = [_minmax_normalize(col) for col in columns]
    result: list[ScoredOption] = []
    for index, option in enumerate(options):
        n_mile = normalized_cols[0][index]
        n_slack = normalized_cols[1][index]
        n_wait = normalized_cols[2][index]
        n_sla = normalized_cols[3][index]
        weighted = (
            policy.w_mileage * n_mile
            + policy.w_slack * n_slack
            + policy.w_waiting * n_wait
            + (policy.w_sla * n_sla if policy.use_sla else 0.0)
        )
        total = weighted / policy.weight_total
        result.append(
            ScoredOption(
                option=option,
                normalized=(n_mile, n_slack, n_wait, n_sla),
                total_score=total,
            )
        )
    return result


def _option_key(option: InsertionOption, score: float) -> tuple[float, int, int, int]:
    return (score, option.pickup_index, option.dropoff_index, option.rider_id)


def best_scored(options: Iterable[ScoredOption]) -> ScoredOption | None:
    """总分最低；并列先比插入位置，再比 rider_id（确定性 tie-break）。"""
    return min(options, key=lambda s: _option_key(s.option, s.total_score), default=None)


def best_per_rider(scored: Sequence[ScoredOption]) -> dict[int, ScoredOption]:
    """每个骑手的最低分候选，按 rider_id 返回。"""
    out: dict[int, ScoredOption] = {}
    for item in sorted(
        scored,
        key=lambda s: (
            s.option.rider_id,
            s.total_score,
            s.option.pickup_index,
            s.option.dropoff_index,
        ),
    ):
        out.setdefault(item.option.rider_id, item)
    return out
