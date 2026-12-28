"""候选剪枝（E3）压测辅助：构造带既有路线的批次上下文并测量遗憾率。

遗憾率口径（本实现暂定，规划书未给公式）：
- 对同一批次、同一订单，分别用“关闭剪枝的精确枚举”和“开启剪枝”得到全套候选；
- 记精确最优为 exact_best，记剪枝后策略选中的候选在精确候选集中的总分为
  chosen_exact_score；
- 单订单遗憾 = max(0, chosen_exact_score − exact_best.total_score)；
- 遗憾率 = 单订单遗憾 > 1e-12 的订单数 / 参与评估的订单数。
同时报告平均/最大遗憾分差与候选数量变化。该口径需评审确认（与 E3 一起冻结）。
"""

from __future__ import annotations

import time
from dataclasses import dataclass, replace

from dispatch.contracts import (
    CostPolicy,
    DecisionContext,
    InfoLevel,
    PruningConfig,
    ScoredOption,
)
from dispatch.dispatch.cost import best_scored, score_candidates
from dispatch.dispatch.insertion import enumerate_insertions
from dispatch.dispatch.strategies import DEFAULT_REGISTRY, Strategy
from dispatch.domain.models import RiderView, Stop, StopKind
from dispatch.experiment.benchmark import build_benchmark_scenario
from dispatch.simulation.scenario import Scenario


@dataclass(frozen=True, slots=True)
class PruningRegretResult:
    strategy: str
    orders: int
    pruning_active_orders: int
    regret_orders: int
    #: 平均相对遗憾（目标 <2%）：sum((剪枝选择精确得分−精确最优)/精确最优) / 订单数。
    regret_rate: float
    #: 剪枝选择与精确最优不同的订单占比（仅作辅助信息，不是目标口径）。
    mismatch_rate: float
    mean_gap: float
    max_gap: float
    max_relative_gap: float
    mean_candidates_exact: float
    mean_candidates_pruned: float
    max_candidates_per_rider: int
    exact_seconds: float
    pruned_seconds: float

    def to_dict(self) -> dict[str, object]:
        return {
            "strategy": self.strategy,
            "orders": self.orders,
            "pruning_active_orders": self.pruning_active_orders,
            "regret_orders": self.regret_orders,
            "regret_rate": self.regret_rate,
            "mismatch_rate": self.mismatch_rate,
            "mean_gap": self.mean_gap,
            "max_gap": self.max_gap,
            "max_relative_gap": self.max_relative_gap,
            "mean_candidates_exact": self.mean_candidates_exact,
            "mean_candidates_pruned": self.mean_candidates_pruned,
            "max_candidates_per_rider": self.max_candidates_per_rider,
            "exact_seconds": self.exact_seconds,
            "pruned_seconds": self.pruned_seconds,
        }


def build_filled_context(
    scenario: Scenario,
    strategy: Strategy,
    *,
    pending_orders: int = 16,
    active_per_rider: int = 2,
    epsilon: float = 0.1,
) -> DecisionContext:
    """构造一个“骑手已带若干在途单 + 一批待派单”的压力上下文。

    每个骑手按 `active_per_rider` 分配既有订单，路线为“先全部取货、再全部送达”
    （合法且满载时插入候选数最大）。剩余的 `pending_orders` 作为本批待派订单。
    该上下文用于剪枝/性能测量，不参与业务实验结论。
    """
    if active_per_rider < 0 or pending_orders < 0:
        raise ValueError("订单数不能为负")
    capacities = {r.capacity for r in scenario.riders}
    if active_per_rider > min(capacities):
        raise ValueError("active_per_rider 不能超过骑手容量")
    n_riders = len(scenario.riders)
    needed = n_riders * active_per_rider + pending_orders
    if len(scenario.orders) < needed:
        raise ValueError("场景订单数不足以构造压力上下文")
    truths = scenario.orders
    active_count = n_riders * active_per_rider
    active_truths = truths[:active_count]
    pending_truths = truths[active_count:needed]

    riders: list[RiderView] = []
    for index, spec in enumerate(scenario.riders):
        group = active_truths[index * active_per_rider : (index + 1) * active_per_rider]
        stops: list[Stop] = []
        for item in group:
            order = item.order
            stops.append(Stop(order.order_id, StopKind.PICKUP, order.pickup_node))
        for item in group:
            order = item.order
            stops.append(Stop(order.order_id, StopKind.DELIVERY, order.dropoff_node))
        riders.append(
            RiderView(
                rider_id=spec.rider_id,
                start_node=spec.start_node,
                start_time=0.0,
                route=tuple(stops),
                capacity=spec.capacity,
                active_orders=active_per_rider,
                locked_prefix=0,
            )
        )

    index_truths = truths[:needed]
    order_index = {item.order.order_id: item.order for item in index_truths}
    pending = tuple(item.order for item in pending_truths)
    enhanced = strategy.policy.use_prediction
    predictions: dict[int, float] = {}
    if enhanced:
        predictions = {
            item.order.order_id: scenario.predicted_ready_at(item, epsilon)
            for item in index_truths
        }
    return DecisionContext(
        now=0.0,
        network=scenario.network,
        snapshot=scenario.snapshots[0],
        info_level=InfoLevel.ENHANCED if enhanced else InfoLevel.BASIC,
        orders=pending,
        order_index=order_index,
        riders=tuple(riders),
        predicted_ready_at=predictions,
        sla_enabled=bool(strategy.policy.use_sla),
    )


def _order_options(
    context: DecisionContext, order_id: int, policy: CostPolicy
) -> list[ScoredOption]:
    order = context.order_index[order_id]
    raw = []
    for rider in sorted(context.riders, key=lambda r: r.rider_id):
        raw.extend(
            enumerate_insertions(
                network=context.network,
                snapshot=context.snapshot,
                rider=rider,
                new_order=order,
                order_index=context.order_index,
                policy=policy,
                predicted_ready_at=(
                    context.predicted_ready_at if policy.use_prediction else None
                ),
            )
        )
    return score_candidates(raw, policy)


def measure_pruning_regret(
    context: DecisionContext,
    strategy_name: str,
    *,
    max_candidates_per_rider: int = 8,
) -> PruningRegretResult:
    """在给定上下文上比较精确枚举与剪枝后的订单级选择，计算遗憾率。"""
    strategy = DEFAULT_REGISTRY.create(strategy_name)
    exact_policy = replace(
        strategy.policy, pruning=PruningConfig(enabled=False)
    )
    pruned_policy = replace(
        strategy.policy,
        pruning=PruningConfig(enabled=True, max_candidates_per_rider=max_candidates_per_rider),
    )

    order_ids = [order.order_id for order in context.orders]
    started = time.perf_counter()
    exact_by_order = {
        oid: _order_options(context, oid, exact_policy) for oid in order_ids
    }
    exact_seconds = time.perf_counter() - started
    started = time.perf_counter()
    pruned_by_order = {
        oid: _order_options(context, oid, pruned_policy) for oid in order_ids
    }
    pruned_seconds = time.perf_counter() - started

    regrets: list[float] = []
    relative_gaps: list[float] = []
    evaluated = 0
    active = 0
    regret_count = 0
    total_candidates_exact = 0
    total_candidates_pruned = 0
    for oid in order_ids:
        exact_scored = exact_by_order[oid]
        pruned_scored = pruned_by_order[oid]
        if not exact_scored:
            continue
        exact_best = best_scored(exact_scored)
        if exact_best is None:  # pragma: no cover - non-empty list
            continue
        evaluated += 1
        total_candidates_exact += len(exact_scored)
        total_candidates_pruned += len(pruned_scored)
        if len(pruned_scored) < len(exact_scored):
            active += 1
        pruned_best = best_scored(pruned_scored)
        if pruned_best is None:
            # 精确有候选而剪枝无候选属于不可接受的剪枝缺陷，按最大遗憾处理。
            regrets.append(1.0)
            regret_count += 1
            continue
        key = (
            pruned_best.option.rider_id,
            pruned_best.option.pickup_index,
            pruned_best.option.dropoff_index,
        )
        chosen_exact = next(
            (
                item
                for item in exact_scored
                if (
                    item.option.rider_id,
                    item.option.pickup_index,
                    item.option.dropoff_index,
                )
                == key
            ),
            None,
        )
        if chosen_exact is None:  # pragma: no cover - 剪枝是精确候选集的子集
            regrets.append(1.0)
            regret_count += 1
            continue
        gap = max(0.0, chosen_exact.total_score - exact_best.total_score)
        regrets.append(gap)
        if gap > 1e-12:
            regret_count += 1
        if gap <= 1e-12:
            relative_gaps.append(0.0)
        elif exact_best.total_score > 1e-9:
            relative_gaps.append(gap / exact_best.total_score)
        else:
            relative_gaps.append(1.0)

    return PruningRegretResult(
        strategy=strategy_name,
        orders=evaluated,
        pruning_active_orders=active,
        regret_orders=regret_count,
        regret_rate=(sum(relative_gaps) / len(relative_gaps)) if relative_gaps else 0.0,
        mismatch_rate=(regret_count / evaluated) if evaluated else 0.0,
        mean_gap=(sum(regrets) / len(regrets)) if regrets else 0.0,
        max_gap=max(regrets) if regrets else 0.0,
        max_relative_gap=max(relative_gaps) if relative_gaps else 0.0,
        mean_candidates_exact=(total_candidates_exact / evaluated) if evaluated else 0.0,
        mean_candidates_pruned=(total_candidates_pruned / evaluated) if evaluated else 0.0,
        max_candidates_per_rider=max_candidates_per_rider,
        exact_seconds=exact_seconds,
        pruned_seconds=pruned_seconds,
    )


def run_pruning_benchmark(
    strategy_name: str = "S3",
    *,
    seed: int = 2026,
    network_size: int = 60,
    n_riders: int = 60,
    pending_orders: int = 16,
    active_per_rider: int = 2,
    max_candidates_per_rider: int = 8,
    epsilon: float = 0.1,
) -> PruningRegretResult:
    """构造满载路线上下文并测剪枝遗憾率（用于 E3 记录）。"""
    needed = n_riders * active_per_rider + pending_orders
    scenario, _ = build_benchmark_scenario(
        seed=seed,
        n_orders=needed,
        n_riders=n_riders,
        network_size=network_size,
        capacity=max(3, active_per_rider),
    )
    strategy = DEFAULT_REGISTRY.create(strategy_name)
    context = build_filled_context(
        scenario,
        strategy,
        pending_orders=pending_orders,
        active_per_rider=active_per_rider,
        epsilon=epsilon,
    )
    return measure_pruning_regret(
        context,
        strategy_name,
        max_candidates_per_rider=max_candidates_per_rider,
    )
