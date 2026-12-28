"""dispatch 命令行入口：批量实验与 K9 复现性核对。"""

from __future__ import annotations

import argparse
import json
import sys
import time
from dataclasses import replace
from pathlib import Path

from dispatch import __version__
from dispatch.experiment.benchmark import benchmark_single_batch
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.runner import (
    ExperimentSpec,
    RunSummary,
    run_experiment,
    verify_reproducibility,
    write_experiment_outputs,
)
from dispatch.simulation.scenario import generate_scenario


def _cmd_experiment(args: argparse.Namespace) -> int:
    spec: ExperimentSpec = load_experiment_spec(args.config)
    print(
        f"实验 {spec.name}: seeds={spec.seeds} "
        f"epsilons={spec.epsilons} strategies={spec.strategies}",
        flush=True,
    )
    total = len(spec.seeds) * len(spec.epsilons) * len(spec.strategies)
    done = 0
    started = time.perf_counter()

    def progress(summary: RunSummary) -> None:
        nonlocal done
        done += 1
        k1 = summary.metrics.get("K1_on_time_rate")
        k1s = f"{k1:.3f}" if isinstance(k1, (int, float)) else "—"
        print(
            f"[{done}/{total}] seed={summary.seed} eps={summary.epsilon:g} "
            f"{summary.strategy}: K1={k1s} wall={summary.wall_time_s:.1f}s",
            flush=True,
        )

    summaries = run_experiment(spec, progress=progress)
    paths = write_experiment_outputs(spec, summaries, args.out)
    print(f"完成，用时 {time.perf_counter() - started:.1f}s；输出目录 {Path(args.out).resolve()}")
    print(f"报告：{paths['report']}")
    return 0


def _cmd_repro(args: argparse.Namespace) -> int:
    spec = load_experiment_spec(args.config)
    strategies = tuple(x.strip() for x in args.strategies.split(",") if x.strip())
    epsilons = tuple(float(x) for x in args.epsilons.split(",") if x.strip())
    seeds = tuple(int(x) for x in args.seeds.split(",")) if args.seeds else (spec.seeds[0],)
    reports: list[dict[str, object]] = []
    for seed in seeds:
        scenario = generate_scenario(replace(spec.scenario, seed=seed))
        for epsilon in epsilons:
            for strategy in strategies:
                report = verify_reproducibility(scenario, strategy, epsilon)
                report["seed"] = seed
                reports.append(report)
                print(
                    f"seed={seed} eps={epsilon:g} {strategy}: match={report['match']} "
                    f"events={report['events_identical']} orders={report['orders_identical']} "
                    f"digest={str(report['digest_run1'])[:16]}",
                    flush=True,
                )
    if args.out:
        Path(args.out).parent.mkdir(parents=True, exist_ok=True)
        Path(args.out).write_text(
            json.dumps(reports, ensure_ascii=False, indent=2), encoding="utf-8"
        )
    return 0 if all(bool(r["match"]) for r in reports) else 1


def _cmd_benchmark(args: argparse.Namespace) -> int:
    strategies = tuple(x.strip() for x in args.strategies.split(",") if x.strip())
    results = []
    for name in strategies:
        result = benchmark_single_batch(
            name,
            seed=args.seed,
            n_orders=args.orders,
            n_riders=args.riders,
            network_size=args.network_size,
            trials=args.trials,
            epsilon=args.epsilon,
        )
        results.append(result.to_dict())
        status = "PASS" if result.passed_cold() else "FAIL"
        print(
            f"{name}: cold_max={result.cold_max_s:.3f}s "
            f"cold_mean={result.cold_mean_s:.3f}s warm={result.warm_time_s:.3f}s "
            f"target<={result.warm_target_s:.1f}s [{status}]",
            flush=True,
        )
    if args.out:
        out = Path(args.out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"benchmark JSON: {out}")
    return 0 if all(bool(r["passed_cold"]) for r in results) else 1


def _cmd_web(args: argparse.Namespace) -> int:
    import uvicorn

    from dispatch.web.app import create_app

    app = create_app(args.config) if args.config else create_app()
    uvicorn.run(app, host=args.host, port=args.port, log_level="info")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="dispatch", description="同城即时配送智能派单系统")
    parser.add_argument("--version", action="version", version=f"dispatch {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    exp = sub.add_parser("experiment", help="按 YAML 配置运行批量消融/敏感性实验并导出报告")
    exp.add_argument("--config", default="configs/experiment-main.yaml")
    exp.add_argument("--out", default="results/experiments/main")
    exp.set_defaults(func=_cmd_experiment)

    rep = sub.add_parser("repro", help="K9：同配置连续运行两次，核对事件/订单/确定性指标逐位一致")
    rep.add_argument("--config", default="configs/experiment-smoke.yaml")
    rep.add_argument("--strategies", default="S3")
    rep.add_argument("--seeds", default="")
    rep.add_argument("--epsilons", default="0.1")
    rep.add_argument("--out", default="")
    rep.set_defaults(func=_cmd_repro)

    bench = sub.add_parser("benchmark", help="K8：16 单 × 60 骑手单批派单冷缓存耗时")
    bench.add_argument("--strategies", default="S0,S1,S2,S3")
    bench.add_argument("--orders", type=int, default=16)
    bench.add_argument("--riders", type=int, default=60)
    bench.add_argument("--network-size", type=int, default=60)
    bench.add_argument("--seed", type=int, default=2026)
    bench.add_argument("--trials", type=int, default=3)
    bench.add_argument("--epsilon", type=float, default=0.1)
    bench.add_argument("--out", default="results/benchmarks/k8-single-batch.json")
    bench.set_defaults(func=_cmd_benchmark)

    web = sub.add_parser("web", help="启动 FastAPI 三视图调度台原型（默认使用冒烟场景配置）")
    web.add_argument("--config", default="")
    web.add_argument("--host", default="127.0.0.1")
    web.add_argument("--port", type=int, default=8000)
    web.set_defaults(func=_cmd_web)
    return parser


def main(argv: list[str] | None = None) -> int:
    # Windows 终端默认代码页可能不是 UTF-8；强制标准输出/错误用 UTF-8，避免中文报告乱码。
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = build_parser()
    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    sys.exit(main())
