"""运行 200×200 完整日多种子/多策略矩阵压测。

每个 (strategy, seed) 组合在独立子进程中运行，以便用进程峰值工作集测内存；
单个子进程的基线/峰值写入逐次 JSON，父进程再汇总成矩阵 JSON。

用法：
    python scripts/run_stress_200_day_matrix.py \
        --config configs/experiment-stress-200-matrix.yaml \
        --out results/benchmarks/stress-200x200-day-matrix.json
"""

from __future__ import annotations

import argparse
import json
import platform
import statistics
import subprocess
import sys
from datetime import datetime
from pathlib import Path

from dispatch.experiment.config import load_experiment_spec

ROOT = Path(__file__).resolve().parents[1]

_SUMMARY_KEYS = (
    "wall_seconds",
    "baseline_rss_mb",
    "peak_rss_mb",
    "peak_rss_delta_mb",
    "k1_on_time_rate",
    "k2_p95_delivery_s",
    "distance_tables",
    "table_evictions",
    "total_orders",
)


def _summary(items: list[dict[str, object]]) -> dict[str, dict[str, float] | int]:
    result: dict[str, dict[str, float] | int] = {"runs": len(items)}
    for key in _SUMMARY_KEYS:
        values = [float(item[key]) for item in items if isinstance(item.get(key), (int, float))]
        if not values:
            continue
        result[key] = {
            "mean": statistics.mean(values),
            "min": min(values),
            "max": max(values),
        }
    return result


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--config",
        default=str(ROOT / "configs" / "experiment-stress-200-matrix.yaml"),
    )
    ap.add_argument("--strategies", nargs="+", default=None, help="默认取配置中的 strategies")
    ap.add_argument("--seeds", nargs="+", type=int, default=None, help="默认取配置中的 seeds")
    ap.add_argument("--epsilon", type=float, default=None)
    ap.add_argument(
        "--runs-dir",
        default=str(ROOT / "results" / "experiments" / "stress-200x200-day-matrix"),
    )
    ap.add_argument(
        "--out",
        default=str(ROOT / "results" / "benchmarks" / "stress-200x200-day-matrix.json"),
    )
    ap.add_argument("--resume", action="store_true", help="复用已存在的逐次 JSON")
    args = ap.parse_args()

    spec = load_experiment_spec(args.config)
    strategies = list(args.strategies or spec.strategies)
    seeds = list(args.seeds or spec.seeds)
    runs_dir = Path(args.runs_dir)
    runs_dir.mkdir(parents=True, exist_ok=True)
    runs: list[dict[str, object]] = []

    for strategy in strategies:
        for seed in seeds:
            run_path = runs_dir / f"{strategy}-s{seed}.json"
            if args.resume and run_path.is_file():
                print(f"skip existing {run_path}", flush=True)
            else:
                command = [
                    sys.executable,
                    str(ROOT / "scripts" / "run_stress_200_day.py"),
                    "--config",
                    str(Path(args.config)),
                    "--strategy",
                    strategy,
                    "--seed",
                    str(seed),
                    "--measure-rss",
                    "--out",
                    str(run_path),
                ]
                if args.epsilon is not None:
                    command.extend(["--epsilon", str(args.epsilon)])
                print(f"run {strategy} seed={seed} ...", flush=True)
                subprocess.run(command, check=True)
            payload = json.loads(run_path.read_text(encoding="utf-8"))
            runs.append(payload)

    by_strategy = {}
    for strategy in strategies:
        items = [item for item in runs if item.get("strategy") == strategy]
        by_strategy[strategy] = _summary(items)

    epsilon_value = (
        args.epsilon if args.epsilon is not None else (runs[0]["epsilon"] if runs else None)
    )
    aggregate = {
        "config": str(args.config),
        "network_size": runs[0]["network_size"] if runs else None,
        "strategies": strategies,
        "seeds": seeds,
        "epsilon": epsilon_value,
        "measurement": "process peak RSS (PeakWorkingSetSize on Windows; ru_maxrss on POSIX)",
        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "platform": platform.platform(),
        "python": sys.version.split()[0],
        "runs": runs,
        "summary_by_strategy": by_strategy,
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(aggregate, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"matrix JSON: {out}")
    for strategy, summary in by_strategy.items():
        wall = summary.get("wall_seconds")
        rss = summary.get("peak_rss_mb")
        print(
            f"summary {strategy}: runs={summary['runs']} "
            f"wall_mean={wall['mean']:.1f}s "  # type: ignore[index]
            f"rss_peak_mean={rss['mean']:.1f}MB"  # type: ignore[index]
        )


if __name__ == "__main__":
    main()
