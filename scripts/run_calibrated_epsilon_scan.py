"""按 D-010 校准权重重跑旧 seeds 42–46 的 60 次 ε 敏感性扫描。

策略为基线 S0/S1 + 校准增强 S2c/S3c；ε ∈ {0, 0.1, 0.2}。
输出到独立目录，避免覆盖 `results/experiments/epsilon-scan-5seed` 的历史 v0.1 结果。
"""

from __future__ import annotations

import argparse
import time
from dataclasses import replace
from pathlib import Path

from dispatch.experiment.calibrated import CALIBRATED_NAMES, calibrated_registry
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.metrics import compute_metrics, deterministic_metrics, metrics_digest
from dispatch.experiment.runner import (
    ExperimentSpec,
    RunSummary,
    assert_ablation_pruning_disabled,
    write_experiment_outputs,
)
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import generate_scenario

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(ROOT / "configs" / "experiment-epsilon.yaml"))
    ap.add_argument("--seeds", default="42,43,44,45,46")
    ap.add_argument("--epsilons", default="0,0.1,0.2")
    ap.add_argument(
        "--out",
        default=str(ROOT / "results" / "experiments" / "epsilon-scan-calibrated-5seed"),
    )
    args = ap.parse_args()

    base = load_experiment_spec(args.config)
    seeds = tuple(int(x) for x in args.seeds.split(","))
    epsilons = tuple(float(x) for x in args.epsilons.split(","))
    spec = ExperimentSpec(
        name="epsilon-scan-calibrated-5seed",
        scenario=replace(base.scenario, seed=seeds[0]),
        strategies=CALIBRATED_NAMES,
        seeds=seeds,
        epsilons=epsilons,
    )
    registry = calibrated_registry()
    assert_ablation_pruning_disabled(spec.strategies, registry)

    summaries: list[RunSummary] = []
    for seed in seeds:
        scenario = generate_scenario(replace(spec.scenario, seed=seed))
        for epsilon in epsilons:
            for name in spec.strategies:
                started = time.perf_counter()
                result = run_simulation(scenario, name, epsilon=epsilon, registry=registry)
                wall = time.perf_counter() - started
                metrics = compute_metrics(result)
                digest = metrics_digest(deterministic_metrics(metrics))
                summary = RunSummary(
                    strategy=name,
                    seed=seed,
                    epsilon=float(epsilon),
                    metrics=metrics,
                    deterministic_digest=digest,
                    wall_time_s=wall,
                    event_count=len(result.events),
                    decision_count=len(result.dispatch_records),
                )
                summaries.append(summary)
                print(
                    f"seed={seed} eps={epsilon:g} {name}: "
                    f"K1={metrics['K1_on_time_rate']:.4f} "
                    f"K2={metrics['K2_p95_delivery_s']:.1f} "
                    f"K4={metrics['K4_empty_mileage_rate']:.4f} wall={wall:.1f}s",
                    flush=True,
                )

    paths = write_experiment_outputs(spec, summaries, args.out)
    print("report:", paths["report"])


if __name__ == "__main__":
    main()
