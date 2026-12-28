"""Web 批量实验后台任务：多种子、多 ε、多策略的进程内异步运行。"""

from __future__ import annotations

import copy
import threading
import uuid
from collections.abc import Sequence
from datetime import UTC, datetime
from typing import Any

from dispatch.dispatch.strategies import DEFAULT_REGISTRY
from dispatch.experiment.runner import (
    ExperimentSpec,
    RunSummary,
    aggregate_runs,
    compute_effects,
    run_experiment,
)

MAX_BATCH_RUNS = 200
SUMMARY_METRICS = (
    "K1_on_time_rate",
    "K2_p95_delivery_s",
    "K3_mean_positive_wait_s",
    "K4_empty_mileage_rate",
)


def _now_iso() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def _summary_table(aggregate: Sequence[dict[str, Any]]) -> list[dict[str, Any]]:
    rows: dict[tuple[float, str], dict[str, Any]] = {}
    for raw in aggregate:
        metric = str(raw["metric"])
        if metric not in SUMMARY_METRICS:
            continue
        epsilon = float(raw["epsilon"])
        strategy = str(raw["strategy"])
        key = (epsilon, strategy)
        entry = rows.setdefault(
            key,
            {
                "epsilon": epsilon,
                "strategy": strategy,
                "n": int(raw["n"]),
                "metrics": {},
            },
        )
        entry["metrics"][metric] = {
            "mean": raw["mean"],
            "ci95_half": raw["ci95_half"],
        }
    return [rows[key] for key in sorted(rows)]


class BatchExperimentManager:
    """在进程内线程中运行批量实验；任务结果只保存在内存（重启丢失）。"""

    def __init__(self, base_spec: ExperimentSpec) -> None:
        self._base_spec = base_spec
        self._jobs: dict[str, dict[str, Any]] = {}
        self._lock = threading.RLock()

    def submit(
        self,
        strategies: Sequence[str] | None = None,
        seeds: Sequence[int] | None = None,
        epsilons: Sequence[float] | None = None,
    ) -> dict[str, Any]:
        strategies_t = tuple(strategies) if strategies is not None else self._base_spec.strategies
        seeds_t = tuple(int(s) for s in seeds) if seeds is not None else self._base_spec.seeds
        epsilons_t = (
            tuple(float(e) for e in epsilons) if epsilons is not None else self._base_spec.epsilons
        )
        for name in strategies_t:
            if name not in DEFAULT_REGISTRY:
                raise ValueError(f"未知策略 {name!r}")
        total = len(strategies_t) * len(seeds_t) * len(epsilons_t)
        if total == 0:
            raise ValueError("批量实验至少需要 1 次运行")
        if total > MAX_BATCH_RUNS:
            raise ValueError(f"批量实验最多 {MAX_BATCH_RUNS} 次运行，当前 {total} 次")
        spec = ExperimentSpec(
            name="web-batch",
            scenario=self._base_spec.scenario,
            strategies=strategies_t,
            seeds=seeds_t,
            epsilons=epsilons_t,
        )
        job_id = f"batch-{uuid.uuid4().hex[:8]}"
        job: dict[str, Any] = {
            "job_id": job_id,
            "status": "queued",
            "total": total,
            "completed": 0,
            "max_runs": MAX_BATCH_RUNS,
            "spec": {
                "strategies": list(strategies_t),
                "seeds": list(seeds_t),
                "epsilons": list(epsilons_t),
            },
            "created_at": _now_iso(),
            "started_at": None,
            "finished_at": None,
            "error": None,
            "last_run": None,
            "results": None,
        }
        with self._lock:
            self._jobs[job_id] = job
        threading.Thread(target=self._run, args=(job_id, spec), daemon=True, name=job_id).start()
        return self.get(job_id)

    def _on_progress(self, job_id: str, summary: RunSummary) -> None:
        with self._lock:
            job = self._jobs.get(job_id)
            if job is None:
                return
            job["completed"] = int(job["completed"]) + 1
            job["last_run"] = summary.to_dict()

    def _run(self, job_id: str, spec: ExperimentSpec) -> None:
        with self._lock:
            job = self._jobs.get(job_id)
            if job is None:
                return
            job["status"] = "running"
            job["started_at"] = _now_iso()
        try:
            summaries = run_experiment(
                spec,
                progress=lambda summary: self._on_progress(job_id, summary),
            )
        except Exception as exc:  # noqa: BLE001 - 后台任务状态必须记录失败原因
            with self._lock:
                failed = self._jobs.get(job_id)
                if failed is not None:
                    failed["status"] = "failed"
                    failed["error"] = f"{type(exc).__name__}: {exc}"
                    failed["finished_at"] = _now_iso()
            return
        aggregate = aggregate_runs(summaries)
        effects = compute_effects(summaries)
        summary_table = _summary_table(aggregate)
        total_wall = sum(summary.wall_time_s for summary in summaries)
        with self._lock:
            finished = self._jobs.get(job_id)
            if finished is None:
                return
            finished["completed"] = len(summaries)
            finished["status"] = "done"
            finished["finished_at"] = _now_iso()
            finished["last_run"] = summaries[-1].to_dict() if summaries else None
            finished["results"] = {
                "summaries": [summary.to_dict() for summary in summaries],
                "aggregate": aggregate,
                "effects": effects,
                "summary_table": summary_table,
                "total_wall_time_s": total_wall,
            }

    def get(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            job = self._jobs.get(job_id)
            if job is None:
                raise KeyError(job_id)
            return copy.deepcopy(job)

    def list_jobs(self) -> list[dict[str, Any]]:
        with self._lock:
            jobs = sorted(
                self._jobs.values(),
                key=lambda item: str(item["created_at"]),
                reverse=True,
            )
            views = []
            for job in jobs:
                view = copy.deepcopy(job)
                view.pop("results", None)
                views.append(view)
            return views
