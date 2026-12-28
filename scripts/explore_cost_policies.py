"""探索性权重校准（不属于预注册主实验）：只用于找下一轮可验证的候选口径。

用法：python scripts/explore_cost_policies.py --seed 1001
      --out results/experiments/calibration/pilot_seed1001.json
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, replace
from pathlib import Path

from dispatch.contracts import CostPolicy
from dispatch.dispatch.strategies import BatchMatchingStrategy, GreedyStrategy
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.metrics import compute_metrics
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import generate_scenario

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=1001)
    ap.add_argument("--out", default="results/experiments/calibration/pilot_seed1001.json")
    args = ap.parse_args()
    spec = load_experiment_spec(ROOT / "configs" / "experiment-main.yaml")
    scenario = generate_scenario(replace(spec.scenario, seed=args.seed))
    variants: list[tuple[str, object]] = [
        ("S0_baseline", GreedyStrategy("S0_baseline", CostPolicy.basic())),
        ("S3_current", BatchMatchingStrategy("S3_current", CostPolicy.enhanced())),
        (
            "S3_w_m.30_s.30_wait.05_sla.35",
            BatchMatchingStrategy(
                "S3_balanced_sla",
                CostPolicy(
                    w_mileage=0.30,
                    w_slack=0.30,
                    w_waiting=0.05,
                    w_sla=0.35,
                    use_prediction=True,
                    use_sla=True,
                ),
            ),
        ),
        (
            "S3_w_m.30_s.30_wait.00_sla.40",
            BatchMatchingStrategy(
                "S3_sla_focus",
                CostPolicy(
                    w_mileage=0.30,
                    w_slack=0.30,
                    w_waiting=0.0,
                    w_sla=0.40,
                    use_prediction=True,
                    use_sla=True,
                ),
            ),
        ),
        (
            "S3_prediction_only_wait.10_no_sla",
            BatchMatchingStrategy(
                "S3_pred_only",
                CostPolicy(
                    w_mileage=0.40, w_slack=0.40, w_waiting=0.10, use_prediction=True, use_sla=False
                ),
            ),
        ),
        (
            "S2_w_m.30_s.30_wait.05_sla.35",
            GreedyStrategy(
                "S2_balanced_sla",
                CostPolicy(
                    w_mileage=0.30,
                    w_slack=0.30,
                    w_waiting=0.05,
                    w_sla=0.35,
                    use_prediction=True,
                    use_sla=True,
                ),
            ),
        ),
    ]
    rows = []
    for name, strategy in variants:
        result = run_simulation(scenario, strategy, epsilon=0.1)
        m = compute_metrics(result)
        row = {
            "name": name,
            "policy": asdict(strategy.policy),
            "metrics": {
                k: m[k]
                for k in (
                    "K1_on_time_rate",
                    "K2_p95_delivery_s",
                    "K3_mean_positive_wait_s",
                    "K4_empty_mileage_rate",
                    "K5_regional_gini",
                    "delivered_count",
                    "timed_out_count",
                    "cancelled_count",
                    "unfinished_count",
                )
            },
        }
        rows.append(row)
        print(
            name,
            {k: (round(v, 4) if isinstance(v, float) else v) for k, v in row["metrics"].items()},
            flush=True,
        )
    out = ROOT / args.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        json.dumps(
            {"seed": args.seed, "epsilon": 0.1, "exploratory": True, "rows": rows},
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    print("saved", out)


if __name__ == "__main__":
    main()
