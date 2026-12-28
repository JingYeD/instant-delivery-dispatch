"""200×200 压测记录（SC-4 / E3）：单批冷/热决策、距离表数量与内存。

用法：
    python scripts/run_stress_200.py --network-size 200 --orders 16 --riders 60 \
        --strategy S3 --out results/benchmarks/stress-200x200.json
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from dispatch.experiment.stress import run_batch_stress

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--strategy", default="S3")
    ap.add_argument("--network-size", type=int, default=200)
    ap.add_argument("--orders", type=int, default=16)
    ap.add_argument("--riders", type=int, default=60)
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--epsilon", type=float, default=0.1)
    ap.add_argument("--no-pruning", action="store_true")
    ap.add_argument("--table-cache-size", type=int, default=0)
    ap.add_argument("--pruning-riders", type=int, default=20)
    ap.add_argument("--pruning-orders", type=int, default=8)
    ap.add_argument("--max-candidates", type=int, default=8)
    ap.add_argument("--out", default=str(ROOT / "results" / "benchmarks" / "stress-200x200.json"))
    args = ap.parse_args()

    result = run_batch_stress(
        strategy_name=args.strategy,
        network_size=args.network_size,
        orders=args.orders,
        riders=args.riders,
        seed=args.seed,
        epsilon=args.epsilon,
        include_pruning=not args.no_pruning,
        pruning_riders=args.pruning_riders,
        pruning_orders=args.pruning_orders,
        max_candidates_per_rider=args.max_candidates,
        table_cache_size=args.table_cache_size,
    )
    payload = result.to_dict()
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"{args.network_size}x{args.network_size} {args.strategy}: "
        f"build={result.network_build_seconds:.2f}s cold={result.cold_seconds:.2f}s "
        f"warm={result.warm_seconds:.2f}s tables={result.tables_cold}->{result.tables_warm} "
        f"peak_mem={result.peak_memory_mb:.1f}MB"
    )
    if result.pruning is not None:
        pr = result.pruning
        print(
            "pruning: "
            f"regret_rate={float(pr['regret_rate']):.4%} "
            f"mismatch={float(pr['mismatch_rate']):.2%} "
            f"orders={pr['orders']} "
            f"candidates={float(pr['mean_candidates_exact']):.1f}->"
            f"{float(pr['mean_candidates_pruned']):.1f}"
        )
    print(f"stress JSON: {out}")


if __name__ == "__main__":
    main()
