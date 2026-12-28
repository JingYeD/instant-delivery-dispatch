"""批量消融/敏感性实验 runner 与结果导出（FR-09/FR-10 的实验部分）。"""

from __future__ import annotations

import csv
import json
import math
import statistics
import time
from collections import defaultdict
from collections.abc import Callable, Sequence
from dataclasses import asdict, dataclass, field, replace
from pathlib import Path
from typing import Any

from dispatch.dispatch.strategies import DEFAULT_REGISTRY, StrategyRegistry
from dispatch.experiment.metrics import (
    compute_metrics,
    deterministic_metrics,
    metrics_digest,
)
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import Scenario, ScenarioConfig, generate_scenario

#: 双侧 95% Student-t 临界值（df=1..30）；更大 df 用 1.96。
_T95 = {
    1: 12.706,
    2: 4.303,
    3: 3.182,
    4: 2.776,
    5: 2.571,
    6: 2.447,
    7: 2.365,
    8: 2.306,
    9: 2.262,
    10: 2.228,
    11: 2.201,
    12: 2.179,
    13: 2.160,
    14: 2.145,
    15: 2.131,
    16: 2.120,
    17: 2.110,
    18: 2.101,
    19: 2.093,
    20: 2.086,
    21: 2.080,
    22: 2.074,
    23: 2.069,
    24: 2.064,
    25: 2.060,
    26: 2.056,
    27: 2.052,
    28: 2.048,
    29: 2.045,
    30: 2.042,
}

EFFECT_METRICS: tuple[str, ...] = (
    "K1_on_time_rate",
    "K2_p95_delivery_s",
    "K3_mean_positive_wait_s",
    "K4_empty_mileage_rate",
    "K5_regional_gini",
    "K6_mean_reassignment",
    "K7_timeout_attribution_shares.meal_delay",
    "K7_timeout_attribution_shares.capacity_shortage",
    "K7_timeout_attribution_shares.decision_error",
)
EFFECT_PAIRS: tuple[tuple[str, str, str], ...] = (
    ("algorithm_net", "S1", "S0"),
    ("information_net", "S2", "S0"),
    ("interaction", "S3", "S2"),
    ("full_vs_baseline", "S3", "S0"),
    ("calibrated_information_net", "S2c", "S0"),
    ("calibrated_interaction", "S3c", "S2c"),
    ("calibrated_full_vs_baseline", "S3c", "S0"),
    ("cost_greedy_vs_nearest", "S0", "S0n"),
    ("calibrated_greedy_vs_nearest", "S2c", "S0n"),
    ("calibrated_batch_vs_nearest", "S3c", "S0n"),
    ("reassignment_greedy", "S2r", "S2"),
    ("reassignment_batch", "S3r", "S3"),
)


@dataclass(frozen=True, slots=True)
class ExperimentSpec:
    name: str = "main"
    scenario: ScenarioConfig = field(default_factory=ScenarioConfig)
    strategies: tuple[str, ...] = ("S0", "S1", "S2", "S3")
    seeds: tuple[int, ...] = (42, 43, 44, 45, 46)
    epsilons: tuple[float, ...] = (0.1,)

    def __post_init__(self) -> None:
        if not self.strategies or len(set(self.strategies)) != len(self.strategies):
            raise ValueError("strategies 不能为空或重复")
        if not self.seeds or len(set(self.seeds)) != len(self.seeds):
            raise ValueError("seeds 不能为空或重复")
        if not self.epsilons or any(e < 0 for e in self.epsilons):
            raise ValueError("epsilons 不能为空且必须 >=0")


@dataclass(frozen=True, slots=True)
class RunSummary:
    strategy: str
    seed: int
    epsilon: float
    metrics: dict[str, object]
    deterministic_digest: str
    wall_time_s: float
    event_count: int
    decision_count: int

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


def flatten_metrics(metrics: dict[str, object], prefix: str = "") -> dict[str, float | int]:
    """把嵌套 dict 展平成点分键；仅保留数值（None 不进入，原始 JSON 仍保留）。"""
    out: dict[str, float | int] = {}
    for key, value in metrics.items():
        name = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            out.update(flatten_metrics({str(k): v for k, v in value.items()}, name))
        elif (
            isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)
        ):
            out[name] = value
    return out


def assert_ablation_pruning_disabled(
    strategies: Sequence[str], registry: StrategyRegistry | None = None
) -> None:
    """AC-10-2：消融/批量实验自动关闭候选剪枝并验真（防止性能优化污染归因）。"""
    reg = registry or DEFAULT_REGISTRY
    for name in strategies:
        strategy = reg.create(name)
        if strategy.policy.pruning.enabled:
            raise ValueError(
                f"策略 {name} 开启了候选剪枝；消融/批量实验必须关闭剪枝（剪枝仅用于压测）"
            )


def run_experiment(
    spec: ExperimentSpec,
    progress: Callable[[RunSummary], None] | None = None,
) -> list[RunSummary]:
    """按 seed→epsilon→strategy 运行；同一 seed 的 Scenario 跨策略复用纯路网距离表。"""
    assert_ablation_pruning_disabled(spec.strategies)
    summaries: list[RunSummary] = []
    for seed in spec.seeds:
        scenario = generate_scenario(replace(spec.scenario, seed=seed))
        for epsilon in spec.epsilons:
            for strategy in spec.strategies:
                started = time.perf_counter()
                result = run_simulation(scenario, strategy, epsilon=epsilon)
                wall = time.perf_counter() - started
                metrics = compute_metrics(result)
                digest = metrics_digest(deterministic_metrics(metrics))
                summary = RunSummary(
                    strategy=strategy,
                    seed=seed,
                    epsilon=float(epsilon),
                    metrics=metrics,
                    deterministic_digest=digest,
                    wall_time_s=wall,
                    event_count=len(result.events),
                    decision_count=len(result.dispatch_records),
                )
                summaries.append(summary)
                if progress is not None:
                    progress(summary)
    return summaries


def _mean_ci95(values: Sequence[float]) -> tuple[float, float | None]:
    n = len(values)
    mean = statistics.fmean(values)
    if n < 2:
        return mean, None
    sd = statistics.stdev(values)
    tcrit = _T95.get(n - 1, 1.96)
    return mean, tcrit * sd / math.sqrt(n)


def aggregate_runs(summaries: Sequence[RunSummary]) -> list[dict[str, Any]]:
    """扁平行：epsilon,strategy,metric,n,mean,std,ci95_half,ci95_low,ci95_high。"""
    groups: dict[tuple[float, str], list[dict[str, float | int]]] = defaultdict(list)
    for summary in summaries:
        groups[(summary.epsilon, summary.strategy)].append(flatten_metrics(summary.metrics))
    rows: list[dict[str, Any]] = []
    for eps, strategy in sorted(groups):
        records = groups[(eps, strategy)]
        keys = sorted(set().union(*[set(r) for r in records]))
        for key in keys:
            vals = [r[key] for r in records if key in r]
            if not vals:
                continue
            mean, half = _mean_ci95([float(v) for v in vals])
            rows.append(
                {
                    "epsilon": eps,
                    "strategy": strategy,
                    "metric": key,
                    "n": len(vals),
                    "mean": mean,
                    "std": statistics.stdev(vals) if len(vals) > 1 else None,
                    "ci95_half": half,
                    "ci95_low": mean - half if half is not None else None,
                    "ci95_high": mean + half if half is not None else None,
                }
            )
    return rows


def compute_effects(summaries: Sequence[RunSummary]) -> list[dict[str, Any]]:
    """配对（同 eps 同 seed）效应差与 95% CI；效应=hi−lo。"""
    table: dict[tuple[float, int], dict[str, dict[str, object]]] = defaultdict(dict)
    for s in summaries:
        table[(s.epsilon, s.seed)][s.strategy] = s.metrics
    rows: list[dict[str, Any]] = []
    for eps in sorted({s.epsilon for s in summaries}):
        pairs = [(seed, table[(eps, seed)]) for seed in sorted({s.seed for s in summaries})]
        for effect, hi, lo in EFFECT_PAIRS:
            for metric in EFFECT_METRICS:
                diffs: list[float] = []
                for _, by_strategy in pairs:
                    if hi not in by_strategy or lo not in by_strategy:
                        continue
                    mh = flatten_metrics(by_strategy[hi]).get(metric)
                    ml = flatten_metrics(by_strategy[lo]).get(metric)
                    if mh is None or ml is None:
                        continue
                    diffs.append(float(mh) - float(ml))
                if not diffs:
                    continue
                mean, half = _mean_ci95(diffs)
                rows.append(
                    {
                        "epsilon": eps,
                        "effect": effect,
                        "metric": metric,
                        "n_pairs": len(diffs),
                        "mean_diff": mean,
                        "ci95_half": half,
                        "ci95_low": mean - half if half is not None else None,
                        "ci95_high": mean + half if half is not None else None,
                    }
                )
    return rows


def verify_reproducibility(
    scenario: Scenario, strategy: str, epsilon: float = 0.0
) -> dict[str, object]:
    """K9：同一 Scenario/策略/ε 连续跑两次，比较事件、订单记录、确定性指标摘要。"""
    first = run_simulation(scenario, strategy, epsilon=epsilon)
    second = run_simulation(scenario, strategy, epsilon=epsilon)
    m1 = compute_metrics(first)
    m2 = compute_metrics(second)
    d1 = metrics_digest(deterministic_metrics(m1))
    d2 = metrics_digest(deterministic_metrics(m2))
    return {
        "strategy": strategy,
        "seed": scenario.config.seed,
        "epsilon": epsilon,
        "digest_run1": d1,
        "digest_run2": d2,
        "events_identical": first.events == second.events,
        "orders_identical": first.orders == second.orders,
        "metrics_identical": d1 == d2,
        "match": d1 == d2 and first.events == second.events and first.orders == second.orders,
    }


def _write_csv(path: Path, rows: Sequence[dict[str, object]]) -> None:
    if not rows:
        path.write_text("", encoding="utf-8")
        return
    fieldnames = list(rows[0].keys())
    for row in rows[1:]:
        for key in row:
            if key not in fieldnames:
                fieldnames.append(key)
    with path.open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        for row in rows:
            writer.writerow(row)


def _fmt_ci(mean: float | None, half: float | None, digits: int = 3) -> str:
    if mean is None:
        return "—"
    if half is None:
        return f"{mean:.{digits}f}"
    return f"{mean:.{digits}f} ± {half:.{digits}f}"


def _agg_value(
    agg: dict[tuple[float, str, str], dict[str, Any]],
    eps: float,
    strategy: str,
    metric: str,
) -> tuple[float | None, float | None]:
    row = agg.get((eps, strategy, metric))
    if row is None:
        return None, None
    mean = row.get("mean")
    half = row.get("ci95_half")
    return (None if mean is None else float(mean)), (None if half is None else float(half))


def _agg_simple(
    agg: dict[tuple[float, str, str], dict[str, Any]],
    eps: float,
    strategy: str,
    metric: str,
    digits: int = 1,
) -> str:
    mean, _ = _agg_value(agg, eps, strategy, metric)
    return "—" if mean is None else f"{mean:.{digits}f}"


def _effect_text(effects: Sequence[dict[str, Any]], eps: float, effect: str, metric: str) -> str:
    row = next(
        (
            r
            for r in effects
            if float(r["epsilon"]) == eps and r["effect"] == effect and r["metric"] == metric
        ),
        None,
    )
    if row is None:
        return "—"
    mean = float(row["mean_diff"])
    half = row["ci95_half"]
    return f"{mean:+.4f}" if half is None else f"{mean:+.4f} ± {float(half):.4f}"


def _render_report(
    spec: ExperimentSpec,
    summaries: Sequence[RunSummary],
    aggregate: Sequence[dict[str, Any]],
    effects: Sequence[dict[str, Any]],
) -> str:
    agg = {(float(r["epsilon"]), str(r["strategy"]), str(r["metric"])): r for r in aggregate}
    epsilons = sorted({s.epsilon for s in summaries})
    strategies = [s for s in spec.strategies if any(r.strategy == s for r in summaries)]
    cfg = asdict(spec.scenario)
    lines: list[str] = []
    lines.append(f"# 实验报告：{spec.name}\n\n")
    lines.append(
        "> 本报告由 `dispatch.experiment.runner` 自动生成；K1–K7 为 v0.1 暂定口径，"
        "结果不是对策略效果的硬性承诺。\n\n"
    )
    lines.append("## 1 实验设置\n\n")
    lines.append(
        f"- 策略：{', '.join(spec.strategies)}；种子：{', '.join(map(str, spec.seeds))}；"
        f"ε：{', '.join(map(str, spec.epsilons))}\n"
    )
    lines.append(
        f"- 路网 {cfg['network_size']}×{cfg['network_size']}，骑手 {cfg['riders']} 人、"
        f"容量 {cfg['rider_capacity']}，模拟时段 {cfg['horizon_s']:.0f}s，"
        f"派单周期 {cfg['dispatch_interval_s']:.0f}s，基准需求 {cfg['base_rate_per_s']} 单/s，"
        f"承诺窗口 {cfg['promise_window_s']:.0f}s，"
        f"出餐 Normal({cfg['meal_prep_mean_s']:.0f},{cfg['meal_prep_sigma_s']:.0f})s。\n"
    )
    lines.append("\n## 2 各策略结果（均值 ± 95% 置信区间，n=种子数）\n")
    for eps in epsilons:
        lines.append(f"\n### ε = {eps:g}\n\n")
        lines.append(
            "| 策略 | n | K1 准时率 | K2 P95送达(s) | K3 等餐(s) | K4 空驶率 | "
            "K5 区域基尼 | K6 改派 | 交付/取消/未完成 | K8 单批最大耗时(s) |\n"
        )
        lines.append("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n")
        for strategy in strategies:
            ns = sum(1 for s in summaries if s.epsilon == eps and s.strategy == strategy)
            delivered = _agg_simple(agg, float(eps), strategy, "delivered_count")
            cancelled = _agg_simple(agg, float(eps), strategy, "cancelled_count")
            unfinished = _agg_simple(agg, float(eps), strategy, "unfinished_count")
            k1 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K1_on_time_rate"))
            k2 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K2_p95_delivery_s"), 1)
            k3 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K3_mean_positive_wait_s"), 1)
            k4 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K4_empty_mileage_rate"))
            k5 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K5_regional_gini"))
            k6 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K6_mean_reassignment"))
            k8 = _fmt_ci(*_agg_value(agg, float(eps), strategy, "K8_max_decision_s"), 3)
            lines.append(
                f"| {strategy} | {ns} | {k1} | {k2} | {k3} | {k4} | {k5} | {k6} | "
                f"{delivered} / {cancelled} / {unfinished} | {k8} |\n"
            )
    lines.append("\n## 3 效应分解（配对差 hi−lo，均值 ± 95% CI）\n")
    for eps in epsilons:
        lines.append(f"\n### ε = {eps:g}\n\n")
        lines.append(
            "| 效应 | K1 准时率 | K2 P95送达(s) | K4 空驶率 | K7 出餐延误占比 |\n"
            "|---|---:|---:|---:|---:|\n"
        )
        for effect, _, _ in EFFECT_PAIRS:
            if not any(
                float(r["epsilon"]) == float(eps) and r["effect"] == effect for r in effects
            ):
                continue
            c1 = _effect_text(effects, float(eps), effect, "K1_on_time_rate")
            c2 = _effect_text(effects, float(eps), effect, "K2_p95_delivery_s")
            c4 = _effect_text(effects, float(eps), effect, "K4_empty_mileage_rate")
            c7 = _effect_text(
                effects, float(eps), effect, "K7_timeout_attribution_shares.meal_delay"
            )
            lines.append(f"| {effect} | {c1} | {c2} | {c4} | {c7} |\n")
    lines.append("\n## 4 说明与限制\n\n")
    lines.append(
        "- 配对差须看 95% CI 是否跨 0 与多种子方向是否一致，不能只看单次运行。\n"
        "- K8 为墙钟耗时，受机器负载与缓存预热影响，只作工程参考；验收另用独立 benchmark。\n"
        "- 每 seed 原始指标：`runs.json` / `runs.csv`；聚合：`aggregate.csv`；"
        "效应：`effects.csv`。\n"
    )
    return "".join(lines)


def write_experiment_outputs(
    spec: ExperimentSpec, summaries: Sequence[RunSummary], out_dir: str | Path
) -> dict[str, Path]:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    aggregate = aggregate_runs(summaries)
    effects = compute_effects(summaries)
    (out / "spec.json").write_text(
        json.dumps(asdict(spec), ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (out / "runs.json").write_text(
        json.dumps([s.to_dict() for s in summaries], ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    flat_rows: list[dict[str, object]] = []
    for s in summaries:
        row: dict[str, object] = {
            "strategy": s.strategy,
            "seed": s.seed,
            "epsilon": s.epsilon,
            "wall_time_s": s.wall_time_s,
            "event_count": s.event_count,
            "decision_count": s.decision_count,
            "deterministic_digest": s.deterministic_digest,
        }
        row.update(flatten_metrics(s.metrics))
        flat_rows.append(row)
    _write_csv(out / "runs.csv", flat_rows)
    _write_csv(out / "aggregate.csv", aggregate)
    _write_csv(out / "effects.csv", effects)
    report = _render_report(spec, summaries, aggregate, effects)
    report_path = out / "report.md"
    report_path.write_text(report, encoding="utf-8")
    return {
        "spec": out / "spec.json",
        "runs_json": out / "runs.json",
        "runs_csv": out / "runs.csv",
        "aggregate": out / "aggregate.csv",
        "effects": out / "effects.csv",
        "report": report_path,
    }
