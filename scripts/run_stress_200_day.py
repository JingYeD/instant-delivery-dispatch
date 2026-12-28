"""200×200 完整日压测记录：墙钟、距离表 LRU、峰值内存与基础结果。

用法：
    python scripts/run_stress_200_day.py \
        --config configs/experiment-stress-200.yaml \
        --out results/benchmarks/stress-200x200-day.json
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from dispatch.experiment.stress import run_day_stress

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(ROOT / "configs" / "experiment-stress-200.yaml"))
    ap.add_argument("--strategy", default="")
    ap.add_argument("--seed", type=int, default=None)
    ap.add_argument("--epsilon", type=float, default=None)
    ap.add_argument("--no-memory", action="store_true", help="不启用 tracemalloc（200×200 完整日更快）")
    ap.add_argument("--out", default=str(ROOT / "results" / "benchmarks" / "stress-200x200-day.json"))
    args = ap.parse_args()

    result = run_day_stress(
        args.config,
        strategy_name=args.strategy or None,
        seed=args.seed,
        epsilon=args.epsilon,
        measure_memory=not args.no_memory,
    )
    payload = result.to_dict()
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"{result.network_size}x{result.network_size} {result.strategy} seed={result.seed}: "
        f"wall={result.wall_seconds:.1f}s tables={result.distance_tables} "
        f"evict={result.table_evictions} peak_mem={result.peak_memory_mb:.1f}MB "
        f"K1={result.k1_on_time_rate}"
    )
    print(f"stress-day JSON: {out}")


if __name__ == "__main__":
    main()
