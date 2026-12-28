"""E3 候选剪枝遗憾率压测（带既有路线的高负载批次）。

用法示例：
    python scripts/run_pruning_benchmark.py --strategies S2,S3 \
        --seeds 2026,2027,2028,2029,2030 --riders 60 --orders 16 \
        --out results/benchmarks/pruning-e3.json

遗憾率口径见 `dispatch/experiment/pruning.py` 顶部说明：平均相对最优性缺口。
"""

from __future__ import annotations

import argparse
import json
import statistics
from pathlib import Path

from dispatch.experiment.pruning import run_pruning_benchmark

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--strategies", default="S2,S3")
    ap.add_argument("--seeds", default="2026,2027,2028,2029,2030")
    ap.add_argument("--network-size", type=int, default=60)
    ap.add_argument("--riders", type=int, default=60)
    ap.add_argument("--orders", type=int, default=16)
    ap.add_argument("--active", type=int, default=2)
    ap.add_argument("--max-candidates", type=int, default=8)
    ap.add_argument("--epsilon", type=float, default=0.1)
    ap.add_argument("--out", default=str(ROOT / "results" / "benchmarks" / "pruning-e3.json"))
    args = ap.parse_args()

    strategies = [x.strip() for x in args.strategies.split(",") if x.strip()]
    seeds = [int(x) for x in args.seeds.split(",") if x.strip()]
    rows: list[dict[str, object]] = []
    for strategy in strategies:
        for seed in seeds:
            result = run_pruning_benchmark(
                strategy,
                seed=seed,
                network_size=args.network_size,
                n_riders=args.riders,
                pending_orders=args.orders,
                active_per_rider=args.active,
                max_candidates_per_rider=args.max_candidates,
                epsilon=args.epsilon,
            )
            rows.append({"seed": seed, **result.to_dict()})
            print(
                f"{strategy} seed={seed}: regret_rate={result.regret_rate:.4%} "
                f"mismatch={result.mismatch_rate:.2%} max_gap={result.max_gap:.5f} "
                f"candidates {result.mean_candidates_exact:.1f}->{result.mean_candidates_pruned:.1f} "
                f"wall={result.exact_seconds:.2f}s->{result.pruned_seconds:.2f}s",
                flush=True,
            )

    summary: dict[str, object] = {}
    for strategy in strategies:
        group = [r for r in rows if r["strategy"] == strategy]
        if not group:
            continue
        summary[strategy] = {
            "runs": len(group),
            "regret_rate_mean": statistics.fmean(float(r["regret_rate"]) for r in group),
            "regret_rate_max": max(float(r["regret_rate"]) for r in group),
            "mismatch_rate_mean": statistics.fmean(float(r["mismatch_rate"]) for r in group),
            "max_gap": max(float(r["max_gap"]) for r in group),
            "candidates_exact_mean": statistics.fmean(
                float(r["mean_candidates_exact"]) for r in group
            ),
            "candidates_pruned_mean": statistics.fmean(
                float(r["mean_candidates_pruned"]) for r in group
            ),
            "exact_seconds_mean": statistics.fmean(float(r["exact_seconds"]) for r in group),
            "pruned_seconds_mean": statistics.fmean(float(r["pruned_seconds"]) for r in group),
        }
    report = {
        "config": {
            "network_size": args.network_size,
            "riders": args.riders,
            "pending_orders": args.orders,
            "active_per_rider": args.active,
            "max_candidates_per_rider": args.max_candidates,
            "epsilon": args.epsilon,
            "seeds": seeds,
            "strategies": strategies,
        },
        "summary": summary,
        "rows": rows,
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"pruning JSON: {out}")
    for strategy, item in summary.items():
        assert isinstance(item, dict)
        print(
            f"{strategy}: mean regret_rate={item['regret_rate_mean']:.4%}, "
            f"max={item['regret_rate_max']:.4%}, "
            f"target<2% -> {'PASS' if float(item['regret_rate_max']) < 0.02 else 'FAIL'}"
        )


if __name__ == "__main__":
    main()
