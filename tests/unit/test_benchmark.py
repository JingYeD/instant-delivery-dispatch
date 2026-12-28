"""K8 benchmark 的构建逻辑测试（小规模），不把本机短耗时当作验收阈值。"""

from __future__ import annotations

from pathlib import Path

from dispatch.dispatch.strategies import DEFAULT_REGISTRY
from dispatch.experiment.benchmark import (
    benchmark_single_batch,
    build_benchmark_context,
    build_benchmark_scenario,
)


def test_benchmark_scenario_and_context_are_valid() -> None:
    scenario, truths = build_benchmark_scenario(seed=7, n_orders=5, n_riders=6, network_size=10)
    assert len(truths) == 5 and len(scenario.orders) == 5
    assert len(scenario.riders) == 6 and all(r.capacity == 3 for r in scenario.riders)
    assert len({r.start_node for r in scenario.riders}) == 6
    assert scenario.config.riders == 6 and scenario.config.rider_start_nodes is not None
    assert all(t.order.created_at == 0.0 and t.order.promised_at == 2700.0 for t in truths)
    assert scenario.snapshots[0].factors == (1.10, 1.20, 1.30)
    for name in ("S0", "S2"):
        strategy = DEFAULT_REGISTRY.create(name)
        ctx = build_benchmark_context(scenario, strategy, epsilon=0.1)
        assert len(ctx.orders) == 5 and len(ctx.riders) == 6
        assert ctx.now == 0.0
        if name == "S2":
            assert ctx.info_level.value == "enhanced" and len(ctx.predicted_ready_at) == 5
            for t in truths:
                assert ctx.predicted_ready_at[t.order.order_id] > t.true_ready_at
        else:
            assert ctx.info_level.value == "basic" and not ctx.predicted_ready_at
        decision = strategy.decide(ctx)
        assert len(decision.decisions) == 5


def test_benchmark_runs_small_and_reports_timings() -> None:
    result = benchmark_single_batch("S3", seed=7, n_orders=4, n_riders=6, network_size=10, trials=1)
    assert result.strategy == "S3" and result.orders == 4 and result.riders == 6
    assert len(result.cold_times_s) == 1 and result.cold_max_s > 0
    assert result.warm_time_s > 0
    d = result.to_dict()
    assert d["passed_cold"] == (result.cold_max_s <= 1.5)


def test_stress_small_network_records_tables_and_memory() -> None:
    from dispatch.experiment.stress import run_batch_stress

    result = run_batch_stress(
        strategy_name="S3",
        network_size=10,
        orders=4,
        riders=6,
        seed=7,
        include_pruning=False,
    )
    assert result.network_size == 10 and result.orders == 4 and result.riders == 6
    assert result.cold_seconds > 0 and result.warm_seconds > 0
    assert result.tables_cold > 0 and result.tables_warm >= result.tables_cold
    assert result.peak_memory_mb > 0
    assert result.to_dict()["pruning"] is None


def test_day_stress_small_config_records_summary() -> None:
    from dispatch.experiment.stress import run_day_stress

    repo = Path(__file__).resolve().parents[2]
    result = run_day_stress(
        repo / "configs" / "experiment-smoke.yaml",
        strategy_name="S3",
        seed=101,
    )
    assert result.network_size == 12 and result.strategy == "S3"
    assert result.total_orders > 0 and result.wall_seconds > 0
    assert result.peak_memory_mb > 0 and result.distance_tables > 0
    assert result.to_dict()["strategy"] == "S3"
