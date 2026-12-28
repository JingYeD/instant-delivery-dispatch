"""从 results/ 的正式实验结果生成报告用图（matplotlib + Microsoft YaHei）。"""

from __future__ import annotations

import csv
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "results" / "figures"
OUT.mkdir(parents=True, exist_ok=True)
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "Arial"]
plt.rcParams["axes.unicode_minus"] = False
COLORS = {
    "S0": "#64748b",
    "S1": "#2b5ce6",
    "S2": "#d9670f",
    "S3": "#10917f",
    "S2c": "#d9670f",
    "S3c": "#10917f",
}


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def fnum(v: str) -> float:
    return float(v)


def agg_lookup(rows: list[dict[str, str]], eps: float) -> dict[tuple[str, str], dict[str, str]]:
    return {(r["strategy"], r["metric"]): r for r in rows if float(r["epsilon"]) == eps}


def bar_metric(
    ax,
    lookup,
    metric,
    title,
    ylabel,
    fmt="{:.3f}",
    strategies=("S0", "S1", "S2", "S3"),
):
    means = [fnum(lookup[(s, metric)]["mean"]) for s in strategies]
    halves = [fnum(lookup[(s, metric)]["ci95_half"]) for s in strategies]
    bars = ax.bar(strategies, means, yerr=halves, capsize=4, color=[COLORS[s] for s in strategies])
    ax.set_title(title, fontsize=12)
    ax.set_ylabel(ylabel)
    ax.grid(axis="y", alpha=0.25)
    tops = [value + half for value, half in zip(means, halves, strict=True)]
    bottoms = [value - half for value, half in zip(means, halves, strict=True)]
    span = max(tops) - min(bottoms)
    offset = span * 0.04 if span > 0 else 0.001
    for bar, value, half in zip(bars, means, halves, strict=True):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            value + half + offset,
            fmt.format(value),
            ha="center",
            va="bottom",
            fontsize=9,
        )
    ax.margins(y=0.16)
    return means


def main() -> None:
    main_dir = ROOT / "results" / "experiments" / "calibrated-validation-5seed"
    agg = read_csv(main_dir / "aggregate.csv")
    lk = agg_lookup(agg, 0.1)
    strategies = ("S0", "S1", "S2c", "S3c")

    fig, ax = plt.subplots(figsize=(7.2, 4.3), dpi=180)
    means = bar_metric(
        ax,
        lk,
        "K1_on_time_rate",
        "校准权重验证：K1 准时率（seeds 2001–2005，ε=0.10，均值±95% CI）",
        "准时率",
        "{:.3f}",
        strategies,
    )
    ax.set_ylim(min(means) - 0.035, 1.002)
    fig.tight_layout()
    fig.savefig(OUT / "fig_k1_main.png")
    plt.close(fig)

    fig, axes = plt.subplots(1, 2, figsize=(11, 4.2), dpi=180)
    bar_metric(
        axes[0],
        lk,
        "K2_p95_delivery_s",
        "K2：P95 送达时长（越小越好）",
        "秒",
        "{:.0f}",
        strategies,
    )
    bar_metric(
        axes[1],
        lk,
        "K4_empty_mileage_rate",
        "K4：空驶率（越小越好）",
        "比例",
        "{:.3f}",
        strategies,
    )
    fig.tight_layout()
    fig.savefig(OUT / "fig_tradeoff.png")
    plt.close(fig)

    eps_rows = read_csv(
        ROOT / "results" / "experiments" / "epsilon-scan-calibrated-5seed" / "aggregate.csv"
    )
    fig, ax = plt.subplots(figsize=(8.2, 4.5), dpi=180)
    epsilons = [0.0, 0.1, 0.2]
    for s in ("S0", "S1", "S2c", "S3c"):
        means, halves = [], []
        for e in epsilons:
            l = agg_lookup(eps_rows, e)
            means.append(fnum(l[(s, "K1_on_time_rate")]["mean"]))
            halves.append(fnum(l[(s, "K1_on_time_rate")]["ci95_half"]))
        ax.errorbar(epsilons, means, yerr=halves, marker="o", capsize=4, label=s, color=COLORS[s], linewidth=2)
    ax.set_xticks(epsilons)
    ax.set_xlabel("出餐预测相对误差 ε")
    ax.set_ylabel("K1 准时率")
    ax.set_title("ε 敏感性（D-010 校准权重）：S2c 保持高 K1（5 种子，均值±95% CI）")
    ax.grid(alpha=0.25)
    ax.legend(ncol=4, fontsize=9)
    fig.tight_layout()
    fig.savefig(OUT / "fig_epsilon_k1.png")
    plt.close(fig)

    bench = json.loads((ROOT / "results" / "benchmarks" / "k8-single-batch.json").read_text(encoding="utf-8"))
    fig, ax = plt.subplots(figsize=(7.2, 4.2), dpi=180)
    names = [b["strategy"] for b in bench]
    vals = [b["cold_max_s"] for b in bench]
    bars = ax.bar(names, vals, color=[COLORS[s] for s in names])
    ax.axhline(1.5, color="#e11d48", linestyle="--", label="K8 目标 ≤1.5s")
    ax.set_ylabel("冷缓存单批最大决策耗时（秒）")
    ax.set_title("K8 单批决策耗时：16 单 / 60 骑手 / 3 trial 冷缓存")
    for bar, v in zip(bars, vals, strict=True):
        ax.text(bar.get_x() + bar.get_width() / 2, v + 0.02, f"{v:.3f}s", ha="center", fontsize=9)
    ax.set_ylim(0, 1.65)
    ax.legend()
    ax.grid(axis="y", alpha=0.25)
    fig.tight_layout()
    fig.savefig(OUT / "fig_k8_benchmark.png")
    plt.close(fig)

    # 系统架构示意图（报告用）
    fig, ax = plt.subplots(figsize=(12, 5.6), dpi=180)
    ax.set_xlim(0, 12)
    ax.set_ylim(-0.12, 5.6)
    ax.axis("off")

    def box(x: float, y: float, w: float, h: float, title: str, body: str, color: str) -> None:
        ax.add_patch(
            FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.04,rounding_size=0.12", facecolor="#f5f8fc", edgecolor=color, linewidth=2)
        )
        ax.text(x + w / 2, y + h - 0.26, title, ha="center", va="center", fontsize=12, fontweight="bold", color=color)
        ax.text(x + w / 2, y + h / 2 - 0.22, body, ha="center", va="center", fontsize=9.5, color="#1f2937")

    box(0.3, 2.7, 2.35, 2.1, "M1 领域模型与异质路网", "订单/骑手/商家状态机\n60×60 可配置至 200×200\nA* + 反图距离表 + 快照", "#2b5ce6")
    box(3.0, 2.7, 3.0, 2.1, "M2 派单决策引擎", "成本三项 + SLA\n内层穷举插入\n外层容量匹配+虚拟列\nS0–S3 + 改派 S2r/S3r", "#7c3aed")
    box(6.45, 2.7, 2.45, 2.1, "M3 仿真引擎", "离散事件最小堆\n五路独立随机流\nCRN / 噪声 / 取消\n事件日志与回放", "#d9670f")
    box(9.3, 2.7, 2.4, 2.1, "M4 实验平台", "批量 runner\nK1–K8 指标\n95% CI / 效应分解\nCSV/JSON/图表", "#10917f")
    box(6.45, 0.45, 5.25, 1.85, "M5 调度台（Vue 3 + Vite + Leaflet）", "FastAPI：runs/replay/explanations + auth/users/orders\n指标表 · Canvas/真实地图 · 策略切换\n业务后台：登录/用户/订单 CRUD + 台账派单", "#0f766e")
    ax.annotate("", xy=(3.0, 3.75), xytext=(2.65, 3.75), arrowprops=dict(arrowstyle="->", lw=2, color="#334155"))
    ax.annotate("", xy=(6.45, 3.75), xytext=(6.0, 3.75), arrowprops=dict(arrowstyle="->", lw=2, color="#334155"))
    ax.annotate("", xy=(9.3, 3.75), xytext=(8.9, 3.75), arrowprops=dict(arrowstyle="->", lw=2, color="#334155"))
    ax.text(0.3, 5.1, "同城即时配送智能派单系统 V1.0：五个模块 + 一项横切能力（性能工程）", fontsize=14, fontweight="bold")
    ax.text(0.3, 0.02, "横切：反图距离表/LRU · 候选剪枝（opt-in）· 改派（opt-in）· benchmark · 可复现性检查 · Docker/CI（GitHub Actions 已验证）", fontsize=10, color="#475569")
    fig.tight_layout()
    fig.savefig(OUT / "fig_architecture.png", bbox_inches="tight")
    plt.close(fig)
    print("figures written to", OUT)


if __name__ == "__main__":
    main()
