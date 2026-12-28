"""E3 候选剪枝：压测上下文构造与遗憾率测量辅助的测试。"""

from __future__ import annotations

from dispatch.dispatch.strategies import DEFAULT_REGISTRY
from dispatch.experiment.benchmark import build_benchmark_scenario
from dispatch.experiment.pruning import build_filled_context, run_pruning_benchmark


def test_filled_context_has_active_routes_and_pending_orders() -> None:
    scenario, _ = build_benchmark_scenario(
        seed=1, n_orders=20, n_riders=6, network_size=12
    )
    strategy = DEFAULT_REGISTRY.create("S2")
    context = build_filled_context(
        scenario, strategy, pending_orders=4, active_per_rider=2, epsilon=0.1
    )
    assert len(context.riders) == 6
    for rider in context.riders:
        assert rider.active_orders == 2 and len(rider.route) == 4
    assert len(context.orders) == 4
    assert all(o.order_id in context.order_index for o in context.orders)
    assert context.predicted_ready_at  # S2 是 enhanced 上下文


def test_pruning_regret_benchmark_smoke() -> None:
    result = run_pruning_benchmark(
        "S3",
        seed=2026,
        network_size=12,
        n_riders=8,
        pending_orders=6,
        active_per_rider=2,
        max_candidates_per_rider=8,
    )
    assert result.orders == 6
    assert result.pruning_active_orders == 6
    assert 0.0 <= result.regret_rate <= 1.0
    assert 0.0 <= result.mismatch_rate <= 1.0
    assert result.mean_candidates_pruned < result.mean_candidates_exact
    assert result.exact_seconds > 0 and result.pruned_seconds > 0


def test_pruning_limit_above_candidate_count_has_no_regret() -> None:
    result = run_pruning_benchmark(
        "S3",
        seed=2026,
        network_size=12,
        n_riders=8,
        pending_orders=6,
        active_per_rider=2,
        max_candidates_per_rider=100,
    )
    assert result.pruning_active_orders == 0
    assert result.regret_orders == 0
    assert result.regret_rate == 0.0 and result.mismatch_rate == 0.0
    assert result.mean_candidates_pruned == result.mean_candidates_exact
