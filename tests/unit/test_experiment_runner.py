"""批量实验 runner / 导出 / 复现性核对的单元测试。"""

from __future__ import annotations

import csv
import json
from dataclasses import replace
from pathlib import Path

import pytest

from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.runner import (
    EFFECT_METRICS,
    ExperimentSpec,
    aggregate_runs,
    assert_ablation_pruning_disabled,
    compute_effects,
    flatten_metrics,
    run_experiment,
    verify_reproducibility,
    write_experiment_outputs,
)
from dispatch.simulation.scenario import ScenarioConfig, generate_scenario


def test_ablation_guard_rejects_pruning_enabled_strategy() -> None:
    from dispatch.contracts import CostPolicy, PruningConfig
    from dispatch.dispatch.strategies import GreedyStrategy, StrategyRegistry

    registry = StrategyRegistry()
    registry.register(
        "P",
        lambda: GreedyStrategy(
            "P",
            replace(
                CostPolicy.basic(),
                pruning=PruningConfig(enabled=True, max_candidates_per_rider=2),
            ),
        ),
    )
    with pytest.raises(ValueError, match="剪枝"):
        assert_ablation_pruning_disabled(("P",), registry=registry)
    # 内置策略（含 S2r/S3r）都未开启剪枝，批量实验可直接运行
    assert_ablation_pruning_disabled(("S0", "S1", "S2", "S3", "S2r", "S3r"))


def small_spec() -> ExperimentSpec:
    cfg = ScenarioConfig(
        seed=1,
        network_size=8,
        riders=2,
        rider_capacity=2,
        horizon_s=300.0,
        drain_s=300.0,
        dispatch_interval_s=100.0,
        snapshot_interval_s=300.0,
        base_rate_per_s=0.05,
        peak_windows=(),
        peak_multiplier=1.0,
        promise_window_s=500.0,
        meal_prep_mean_s=100.0,
        meal_prep_sigma_s=20.0,
        region_side=2,
    )
    return ExperimentSpec(
        name="unit-smoke",
        scenario=cfg,
        strategies=("S0", "S1", "S2", "S3"),
        seeds=(1, 2),
        epsilons=(0.1,),
    )


def test_flatten_metrics_nested_numeric_only() -> None:
    flat = flatten_metrics(
        {"K1": 0.5, "K7": {"meal_delay": 0.25, "none": None}, "name": "x", "bool": True}
    )
    assert flat == {"K1": 0.5, "K7.meal_delay": 0.25}
    with pytest.raises(ValueError):
        replace(small_spec(), strategies=("S0", "S0"))
    with pytest.raises(ValueError):
        replace(small_spec(), epsilons=(-0.1,))


def test_run_experiment_aggregates_effects_and_exports(tmp_path: Path) -> None:
    spec = small_spec()
    seen: list[str] = []
    summaries = run_experiment(spec, progress=lambda s: seen.append(f"{s.seed}:{s.strategy}"))
    assert len(summaries) == 2 * 4 == 8
    assert len(seen) == 8
    assert all(s.deterministic_digest for s in summaries)
    assert all(s.event_count > 0 and s.decision_count > 0 for s in summaries)
    for s in summaries:
        assert s.seed in (1, 2) and s.epsilon == 0.1
        assert "total_orders" in s.metrics

    agg = aggregate_runs(summaries)
    k1_s0 = next(r for r in agg if r["strategy"] == "S0" and r["metric"] == "K1_on_time_rate")
    assert k1_s0["n"] == 2 and k1_s0["ci95_half"] is not None
    # 同一 seed 的 K1 均值就是两次原始值的平均
    raw = [
        float(s.metrics["K1_on_time_rate"])
        for s in summaries
        if s.strategy == "S0" and s.metrics["K1_on_time_rate"] is not None
    ]
    if raw:
        assert k1_s0["mean"] == pytest.approx(sum(raw) / len(raw))

    effects = compute_effects(summaries)
    assert {r["effect"] for r in effects} == {
        "algorithm_net",
        "information_net",
        "interaction",
        "full_vs_baseline",
    }
    assert {r["metric"] for r in effects} <= set(EFFECT_METRICS)
    assert all(1 <= r["n_pairs"] <= 2 for r in effects)

    paths = write_experiment_outputs(spec, summaries, tmp_path)
    for key in ("spec", "runs_json", "runs_csv", "aggregate", "effects", "report"):
        assert paths[key].is_file()
    assert json.loads(paths["spec"].read_text(encoding="utf-8"))["name"] == "unit-smoke"
    run_json = json.loads(paths["runs_json"].read_text(encoding="utf-8"))
    assert len(run_json) == 8 and "metrics" in run_json[0]
    with paths["runs_csv"].open("r", encoding="utf-8-sig", newline="") as fh:
        rows = list(csv.DictReader(fh))
    assert len(rows) == 8 and "deterministic_digest" in rows[0]
    with paths["aggregate"].open("r", encoding="utf-8-sig", newline="") as fh:
        agg_rows = list(csv.DictReader(fh))
    assert len(agg_rows) == len(agg)
    report = paths["report"].read_text(encoding="utf-8")
    assert "unit-smoke" in report and "效应分解" in report and "S3" in report
    assert "| 效应 |" in report


def test_multiple_epsilons_produce_separate_groups() -> None:
    spec = replace(small_spec(), epsilons=(0.0, 0.2), strategies=("S0", "S3"), seeds=(5,))
    summaries = run_experiment(spec)
    assert len(summaries) == 4
    assert {s.epsilon for s in summaries} == {0.0, 0.2}
    effects = compute_effects(summaries)
    assert {float(r["epsilon"]) for r in effects} == {0.0, 0.2}
    agg = aggregate_runs(summaries)
    assert {float(r["epsilon"]) for r in agg} == {0.0, 0.2}


def test_verify_reproducibility_k9() -> None:
    spec = small_spec()
    scenario = generate_scenario(replace(spec.scenario, seed=1))
    report = verify_reproducibility(scenario, "S3", 0.1)
    assert report["match"] and report["events_identical"] and report["orders_identical"]
    assert report["metrics_identical"] and report["digest_run1"] == report["digest_run2"]
    assert len(report["digest_run1"]) == 64  # type: ignore[arg-type]


def test_load_experiment_config_and_reject_typos(tmp_path: Path) -> None:
    repo = Path(__file__).resolve().parents[2]
    spec = load_experiment_spec(repo / "configs" / "experiment-smoke.yaml")
    assert spec.name == "smoke" and spec.strategies == ("S0", "S1", "S2", "S3")
    assert spec.scenario.network_size == 12 and spec.scenario.peak_windows == ()
    main = load_experiment_spec(repo / "configs" / "experiment-main.yaml")
    assert len(main.seeds) == 5 and main.scenario.network_size == 60
    assert main.scenario.peak_windows[0] == (25200.0, 32400.0)
    stress = load_experiment_spec(repo / "configs" / "experiment-stress-200.yaml")
    assert stress.scenario.network_size == 200
    assert stress.scenario.table_cache_size == 256
    assert stress.strategies == ("S3",) and stress.seeds == (2001,)
    matrix = load_experiment_spec(repo / "configs" / "experiment-stress-200-matrix.yaml")
    assert matrix.strategies == ("S0", "S1", "S2", "S3")
    assert matrix.seeds == (2001, 2002, 2003)
    assert matrix.scenario.network_size == 200
    assert matrix.scenario.table_cache_size == 256
    bad = tmp_path / "bad.yaml"
    bad.write_text("name: x\nscenario:\n  network_size: 8\n  nope: 1\n", encoding="utf-8")
    with pytest.raises(ValueError, match="未知"):
        load_experiment_spec(bad)
