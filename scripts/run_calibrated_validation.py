"""在未参与校准的全新种子上验证 D-010 校准权重策略（S2c/S3c）。"""

from __future__ import annotations

import argparse
import time
from dataclasses import replace
from pathlib import Path

from dispatch.experiment.calibrated import CALIBRATED_NAMES, calibrated_registry
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.metrics import compute_metrics, deterministic_metrics, metrics_digest
from dispatch.experiment.runner import ExperimentSpec, RunSummary, write_experiment_outputs
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import generate_scenario

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(ROOT / "configs" / "experiment-main.yaml"))
    ap.add_argument("--seeds", default="2001,2002,2003,2004,2005")
    ap.add_argument("--epsilon", type=float, default=0.1)
    ap.add_argument(
        "--out", default=str(ROOT / "results" / "experiments" / "calibrated-validation-5seed")
    )
    args = ap.parse_args()
    base = load_experiment_spec(args.config)
    seeds = tuple(int(x) for x in args.seeds.split(","))
    spec = ExperimentSpec(
        name="calibrated-sla-validation-5seed",
        scenario=replace(base.scenario, seed=seeds[0]),
        strategies=CALIBRATED_NAMES,
        seeds=seeds,
        epsilons=(args.epsilon,),
    )
    registry = calibrated_registry()
    summaries: list[RunSummary] = []
    for seed in seeds:
        scenario = generate_scenario(replace(spec.scenario, seed=seed))
        for name in CALIBRATED_NAMES:
            started = time.perf_counter()
            result = run_simulation(scenario, name, epsilon=args.epsilon, registry=registry)
            wall = time.perf_counter() - started
            metrics = compute_metrics(result)
            digest = metrics_digest(deterministic_metrics(metrics))
            summary = RunSummary(
                strategy=name,
                seed=seed,
                epsilon=args.epsilon,
                metrics=metrics,
                deterministic_digest=digest,
                wall_time_s=wall,
                event_count=len(result.events),
                decision_count=len(result.dispatch_records),
            )
            summaries.append(summary)
            print(
                f"seed={seed} {name}: K1={metrics['K1_on_time_rate']:.4f} "
                f"K2={metrics['K2_p95_delivery_s']:.1f} "
                f"K4={metrics['K4_empty_mileage_rate']:.4f} wall={wall:.1f}s",
                flush=True,
            )
    paths = write_experiment_outputs(spec, summaries, args.out)
    print("report:", paths["report"])


if __name__ == "__main__":
    main()
