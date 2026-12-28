"""S0–S3 策略与插件注册表（FR-07，算法设计 v0.1 第 4–5 节）。"""

from __future__ import annotations

import time
from collections.abc import Callable
from dataclasses import replace
from typing import Protocol

from dispatch.contracts import (
    Assignment,
    CostPolicy,
    DecisionContext,
    DispatchDecision,
    InfoLevel,
    InsertionOption,
    ScoredOption,
)
from dispatch.dispatch.cost import best_per_rider, best_scored, score_candidates
from dispatch.dispatch.insertion import enumerate_insertions
from dispatch.dispatch.matching import solve_assignment
from dispatch.domain.models import Order, RiderView, Stop, StopKind

_INFEASIBLE = 1_000_000.0


class UnknownStrategyError(KeyError):
    pass


class Strategy(Protocol):
    name: str
    policy: CostPolicy

    def decide(self, context: DecisionContext) -> DispatchDecision: ...


class StrategyRegistry:
    """名称 → 工厂。内置与自定义策略一律通过注册表创建，核心不改。"""

    def __init__(self) -> None:
        self._factories: dict[str, Callable[[], Strategy]] = {}

    def register(
        self, name: str, factory: Callable[[], Strategy], *, replace: bool = False
    ) -> None:
        if not name:
            raise ValueError("策略名不能为空")
        if not replace and name in self._factories:
            raise ValueError(f"策略 {name!r} 已注册")
        self._factories[name] = factory

    def create(self, name: str) -> Strategy:
        try:
            factory = self._factories[name]
        except KeyError as exc:
            raise UnknownStrategyError(
                f"未知策略: {name!r}（可选: {sorted(self._factories)}）"
            ) from exc
        return factory()

    def names(self) -> tuple[str, ...]:
        return tuple(sorted(self._factories))

    def __contains__(self, name: object) -> bool:
        return name in self._factories


class _BaseStrategy:
    name: str
    policy: CostPolicy

    def __init__(self, name: str, policy: CostPolicy) -> None:
        self.name = name
        self.policy = policy

    def _check_context(self, context: DecisionContext) -> None:
        if self.policy.use_prediction and context.info_level is not InfoLevel.ENHANCED:
            raise ValueError(f"{self.name} 需要 enhanced 决策上下文（含出餐预测）")
        if self.policy.use_sla and not context.sla_enabled:
            raise ValueError(f"{self.name} 需要 sla_enabled=True")

    def _evaluate_order(
        self,
        context: DecisionContext,
        working: dict[int, RiderView],
        order: Order,
    ) -> list[ScoredOption]:
        predictions = context.predicted_ready_at if self.policy.use_prediction else None
        raw: list[InsertionOption] = []
        for rider in sorted(working.values(), key=lambda r: r.rider_id):
            raw.extend(
                enumerate_insertions(
                    network=context.network,
                    snapshot=context.snapshot,
                    rider=rider,
                    new_order=order,
                    order_index=context.order_index,
                    policy=self.policy,
                    predicted_ready_at=predictions,
                )
            )
        return score_candidates(raw, self.policy)

    @staticmethod
    def _accept(working: dict[int, RiderView], chosen: ScoredOption, order_id: int) -> Assignment:
        option = chosen.option
        rider = working[option.rider_id]
        working[option.rider_id] = replace(
            rider,
            route=option.route,
            active_orders=rider.active_orders + 1,
        )
        return Assignment(
            order_id=order_id,
            rider_id=option.rider_id,
            pickup_index=option.pickup_index,
            dropoff_index=option.dropoff_index,
            route_after=option.route,
            score=chosen.total_score,
            breakdown=option.cost,
        )


class GreedyStrategy(_BaseStrategy):
    """逐单贪心：订单按 order_id 升序，每次取全局最低总分候选，接受阈值 virtual_cost。"""

    def decide(self, context: DecisionContext) -> DispatchDecision:
        started = time.perf_counter()
        self._check_context(context)
        working: dict[int, RiderView] = {r.rider_id: r for r in context.riders}
        decisions: list[Assignment] = []
        for order in sorted(context.orders, key=lambda o: o.order_id):
            scored = self._evaluate_order(context, working, order)
            chosen = best_scored(scored)
            count = len(scored)
            if chosen is None:
                decisions.append(Assignment(order.order_id, None, reason="no_feasible_rider"))
                continue
            if chosen.total_score > self.policy.virtual_cost + 1e-12:
                decisions.append(
                    Assignment(
                        order_id=order.order_id,
                        rider_id=None,
                        reason="virtual:cost>threshold",
                        score=None,
                        breakdown=None,
                        candidates_considered=count,
                    )
                )
                continue
            assignment = self._accept(working, chosen, order.order_id)
            decisions.append(
                replace(
                    assignment,
                    reason="greedy",
                    candidates_considered=count,
                )
            )
        return DispatchDecision(self.name, tuple(decisions), time.perf_counter() - started)


class NearestRiderGreedyStrategy(_BaseStrategy):
    """规划书字面口径的最近骑手贪心基线 S0n（仅基础信息）。

    逐单（order_id 升序）：在剩余容量 > 0 的骑手中选到取货点 ETA 最小者
    （并列取 rider_id 小者），把 [pickup, delivery] 直接追加到该骑手路线末尾。
    不使用成本权重、不做出餐预测/SLA、不重排既有停靠点；无可用骑手则不派。
    """

    def decide(self, context: DecisionContext) -> DispatchDecision:
        started = time.perf_counter()
        if self.policy.use_prediction or self.policy.use_sla:
            raise ValueError("最近骑手贪心基线只能使用基础信息")
        working: dict[int, RiderView] = {r.rider_id: r for r in context.riders}
        decisions: list[Assignment] = []
        for order in sorted(context.orders, key=lambda o: o.order_id):
            best: tuple[float, int, RiderView] | None = None
            considered = 0
            for rider in sorted(working.values(), key=lambda r: r.rider_id):
                if rider.remaining_capacity <= 0:
                    continue
                metrics = context.network.travel_metrics(
                    rider.start_node, order.pickup_node, context.snapshot
                )
                if metrics is None:
                    continue
                considered += 1
                eta_s, _distance = metrics
                candidate = (eta_s, rider.rider_id, rider)
                if best is None or (candidate[0], candidate[1]) < (best[0], best[1]):
                    best = candidate
            if best is None:
                decisions.append(
                    Assignment(
                        order_id=order.order_id,
                        rider_id=None,
                        reason="no_feasible_rider",
                        candidates_considered=0,
                    )
                )
                continue
            eta_s, rider_id, rider = best
            pickup_index = len(rider.route)
            new_route = rider.route + (
                Stop(order.order_id, StopKind.PICKUP, order.pickup_node),
                Stop(order.order_id, StopKind.DELIVERY, order.dropoff_node),
            )
            working[rider_id] = replace(
                rider, route=new_route, active_orders=rider.active_orders + 1
            )
            decisions.append(
                Assignment(
                    order_id=order.order_id,
                    rider_id=rider_id,
                    pickup_index=pickup_index,
                    dropoff_index=pickup_index + 1,
                    route_after=new_route,
                    reason="nearest_rider",
                    score=None,
                    breakdown=None,
                    candidates_considered=considered,
                )
            )
        return DispatchDecision(self.name, tuple(decisions), time.perf_counter() - started)


class BatchMatchingStrategy(_BaseStrategy):
    """批量容量匹配：节点复制 + 虚拟列 + 匈牙利；决策后按 order_id 顺序落实插入路线。"""

    def decide(self, context: DecisionContext) -> DispatchDecision:
        started = time.perf_counter()
        self._check_context(context)
        working: dict[int, RiderView] = {r.rider_id: r for r in context.riders}
        orders = sorted(context.orders, key=lambda o: o.order_id)
        scored_by_order: dict[int, list[ScoredOption]] = {}
        best_by_order: dict[int, dict[int, ScoredOption]] = {}
        for order in orders:
            scored = self._evaluate_order(context, working, order)
            scored_by_order[order.order_id] = scored
            best_by_order[order.order_id] = best_per_rider(scored)

        # 列布局：[rider copies in rider_id order ..., virtual columns x n_orders]
        column_rider: list[int | None] = []
        for rider in sorted(context.riders, key=lambda r: r.rider_id):
            column_rider.extend([rider.rider_id] * rider.remaining_capacity)
        n_virtual = len(orders)
        column_rider.extend([None] * n_virtual)
        n_cols = len(column_rider)
        matrix: list[list[float]] = []
        for order in orders:
            row = [_INFEASIBLE] * n_cols
            rider_best = best_by_order[order.order_id]
            for col, rider_id in enumerate(column_rider):
                if rider_id is None:
                    row[col] = self.policy.virtual_cost
                elif rider_id in rider_best:
                    row[col] = rider_best[rider_id].total_score
            matrix.append(row)

        columns = solve_assignment(matrix) if orders else []
        selected_rider: dict[int, int] = {}
        for index, order in enumerate(orders):
            col = columns[index]
            rider_id = column_rider[col]
            if rider_id is not None:
                # 若重算前的分数高于虚拟列（理论不会发生），也按未派处理
                chosen_orig = best_by_order[order.order_id].get(rider_id)
                if (
                    chosen_orig is not None
                    and chosen_orig.total_score <= self.policy.virtual_cost + 1e-12
                ):
                    selected_rider[order.order_id] = rider_id

        # 落实：同一骑手可能拿到多单；按 order_id 顺序依次基于最新路线重新求最佳插入。
        final_by_order: dict[int, Assignment] = {}
        for order in orders:
            count = len(scored_by_order[order.order_id])
            rider_id = selected_rider.get(order.order_id)
            if rider_id is None:
                final_by_order[order.order_id] = Assignment(
                    order_id=order.order_id,
                    rider_id=None,
                    reason="virtual:no profitable feasible rider",
                    candidates_considered=count,
                )
                continue
            scored_now = self._evaluate_order(context, working, order)
            # 只在匹配选中的骑手上重新选择插入位置。
            own = [s for s in scored_now if s.option.rider_id == rider_id]
            chosen = best_scored(own)
            if chosen is None or chosen.total_score > self.policy.virtual_cost + 1e-12:
                final_by_order[order.order_id] = Assignment(
                    order_id=order.order_id,
                    rider_id=None,
                    reason="virtual:became_unprofitable_after_recompute",
                    candidates_considered=count,
                )
                continue
            accepted = self._accept(working, chosen, order.order_id)
            final_by_order[order.order_id] = replace(
                accepted,
                reason="matched",
                candidates_considered=count,
            )
        decisions = tuple(final_by_order[o.order_id] for o in orders)
        return DispatchDecision(self.name, decisions, time.perf_counter() - started)


def builtin_registry() -> StrategyRegistry:
    registry = StrategyRegistry()
    registry.register("S0", lambda: GreedyStrategy("S0", CostPolicy.basic()))
    registry.register("S1", lambda: BatchMatchingStrategy("S1", CostPolicy.basic()))
    registry.register("S2", lambda: GreedyStrategy("S2", CostPolicy.enhanced()))
    registry.register("S3", lambda: BatchMatchingStrategy("S3", CostPolicy.enhanced()))
    registry.register("S0n", lambda: NearestRiderGreedyStrategy("S0n", CostPolicy.basic()))
    reassign_policy = replace(CostPolicy.enhanced(), reassignment=True)
    registry.register("S2r", lambda: GreedyStrategy("S2r", reassign_policy))
    registry.register("S3r", lambda: BatchMatchingStrategy("S3r", reassign_policy))
    return registry


DEFAULT_REGISTRY = builtin_registry()
