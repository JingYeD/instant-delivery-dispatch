"""FastAPI 内部 API + 单页三视图调度台原型（FR-10 P1）。

默认读取 configs/experiment-smoke.yaml 作为交互演示场景；可用环境变量
DISPATCH_WEB_CONFIG 指向别的实验配置（注意主实验一次运行需要几十秒）。
运行历史持久化到本地 SQLite（默认 results/web_state/runs.sqlite3，可用
DISPATCH_WEB_DATA_DIR 或 create_app(data_dir=...) 修改）。
"""

from __future__ import annotations

import csv
import io
import os
from dataclasses import asdict, replace
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from dispatch import __version__
from dispatch.dispatch.strategies import DEFAULT_REGISTRY
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.runner import ExperimentSpec, flatten_metrics
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import generate_scenario
from dispatch.web.store import RunStore

_REPO_ROOT = Path(__file__).resolve().parents[3]
_DEFAULT_CONFIG = _REPO_ROOT / "configs" / "experiment-smoke.yaml"
_DEFAULT_DATA_DIR = _REPO_ROOT / "results" / "web_state"
_STATIC = Path(__file__).resolve().parent / "static" / "index.html"


class RunRequest(BaseModel):
    strategy: str = "S3"
    seed: int | None = None
    epsilon: float | None = None


def _attachment(filename: str) -> dict[str, str]:
    return {"Content-Disposition": f'attachment; filename="{filename}"'}


def create_app(
    config_path: str | Path | None = None, data_dir: str | Path | None = None
) -> FastAPI:
    path = Path(config_path or os.environ.get("DISPATCH_WEB_CONFIG") or _DEFAULT_CONFIG)
    spec: ExperimentSpec = load_experiment_spec(path)
    data_root = Path(data_dir or os.environ.get("DISPATCH_WEB_DATA_DIR") or _DEFAULT_DATA_DIR)
    store = RunStore(data_root / "runs.sqlite3")
    app = FastAPI(title="dispatch 同城即时配送智能派单系统", version=__version__)
    app.state.spec = spec
    app.state.store = store
    assets_dir = _STATIC.parent / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    def payload_or_404(run_id: str) -> dict[str, Any]:
        try:
            return store.get_payload(run_id)
        except KeyError as exc:
            raise HTTPException(404, f"run not found: {run_id}") from exc

    @app.get("/api/health")
    def health() -> dict[str, object]:
        return {"status": "ok", "version": __version__, "history": len(store.list_runs())}

    @app.get("/favicon.ico", include_in_schema=False)
    def favicon() -> Response:
        svg = (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            '<rect width="64" height="64" rx="14" fill="#173b5a"/>'
            '<path d="M18 44V20h14c8 0 13 4 13 11s-5 11-13 11h-6v2z" fill="#45c7ff"/>'
            "</svg>"
        )
        return Response(content=svg, media_type="image/svg+xml")

    @app.get("/api/config")
    def config() -> dict[str, object]:
        return {
            "name": spec.name,
            "strategies": list(spec.strategies),
            "default_strategy": "S3" if "S3" in spec.strategies else spec.strategies[0],
            "seeds": list(spec.seeds),
            "epsilons": list(spec.epsilons),
            "scenario": asdict(spec.scenario),
        }

    @app.post("/api/runs")
    def create_run(request: RunRequest) -> dict[str, object]:
        if request.strategy not in DEFAULT_REGISTRY:
            raise HTTPException(400, f"未知策略 {request.strategy!r}")
        seed = request.seed if request.seed is not None else spec.seeds[0]
        epsilon = request.epsilon if request.epsilon is not None else spec.epsilons[0]
        if epsilon < 0:
            raise HTTPException(400, "epsilon 不能为负")
        scenario = generate_scenario(replace(spec.scenario, seed=seed))
        try:
            result = run_simulation(scenario, request.strategy, epsilon=epsilon)
        except ValueError as exc:
            raise HTTPException(400, str(exc)) from exc
        run_id, _ = store.add(result)
        return store.get_summary(run_id)

    @app.get("/api/runs")
    def list_runs() -> list[dict[str, Any]]:
        return store.list_runs()

    @app.get("/api/runs/{run_id}")
    def get_run(run_id: str) -> dict[str, object]:
        try:
            return store.get_summary(run_id)
        except KeyError as exc:
            raise HTTPException(404, f"run not found: {run_id}") from exc

    @app.get("/api/runs/{run_id}/replay")
    def get_replay(
        run_id: str,
        decisions_only: bool = False,
        limit: int = Query(default=2000, ge=1, le=20000),
    ) -> dict[str, Any]:
        try:
            return store.get_replay(run_id, decisions_only=decisions_only, limit=limit)
        except KeyError as exc:
            raise HTTPException(404, f"run not found: {run_id}") from exc

    @app.get("/api/runs/{run_id}/explanations/{order_id}")
    def get_explanation(run_id: str, order_id: int) -> dict[str, object]:
        try:
            return store.get_explanation(run_id, order_id)
        except KeyError as exc:
            raise HTTPException(404, f"run or order not found: {run_id}/{order_id}") from exc

    @app.get("/api/runs/{run_id}/export/metrics.json")
    def export_metrics_json(run_id: str) -> JSONResponse:
        payload = payload_or_404(run_id)
        return JSONResponse(
            content=payload["metrics"],
            headers=_attachment(f"{run_id}-metrics.json"),
        )

    @app.get("/api/runs/{run_id}/export/metrics.csv")
    def export_metrics_csv(run_id: str) -> Response:
        payload = payload_or_404(run_id)
        flat = flatten_metrics(payload["metrics"])
        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow(["metric", "value"])
        for key, value in sorted(flat.items()):
            writer.writerow([key, value])
        return Response(
            content="\ufeff" + buffer.getvalue(),
            media_type="text/csv; charset=utf-8",
            headers=_attachment(f"{run_id}-metrics.csv"),
        )

    @app.get("/api/runs/{run_id}/export/replay.json")
    def export_replay_json(run_id: str) -> JSONResponse:
        payload = payload_or_404(run_id)
        replay = dict(payload["replay"])
        replay["run_id"] = run_id
        return JSONResponse(content=replay, headers=_attachment(f"{run_id}-replay.json"))

    @app.get("/api/runs/{run_id}/export/result.json")
    def export_result_json(run_id: str) -> JSONResponse:
        payload = payload_or_404(run_id)
        return JSONResponse(content=payload, headers=_attachment(f"{run_id}-result.json"))

    @app.get("/api/runs/{run_id}/export/explanation/{order_id}.json")
    def export_explanation_json(run_id: str, order_id: int) -> JSONResponse:
        try:
            explanation = store.get_explanation(run_id, order_id)
        except KeyError as exc:
            raise HTTPException(404, f"run or order not found: {run_id}/{order_id}") from exc
        return JSONResponse(
            content=explanation,
            headers=_attachment(f"{run_id}-order-{order_id}.json"),
        )

    @app.get("/legacy", response_class=HTMLResponse)
    def legacy_dashboard() -> HTMLResponse:
        legacy = _STATIC.parent / "legacy.html"
        if legacy.exists():
            return HTMLResponse(legacy.read_text(encoding="utf-8"))
        raise HTTPException(404, "legacy dashboard not found")

    @app.get("/", response_class=HTMLResponse)
    def dashboard() -> HTMLResponse:
        if _STATIC.exists():
            return HTMLResponse(_STATIC.read_text(encoding="utf-8"))
        return HTMLResponse("<h1>dispatch</h1><p>dashboard static file missing</p>")

    return app


app = create_app()
