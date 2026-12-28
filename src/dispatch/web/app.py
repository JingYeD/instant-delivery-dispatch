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

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from dispatch import __version__
from dispatch.dispatch.strategies import DEFAULT_REGISTRY
from dispatch.domain.models import Order
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.runner import ExperimentSpec, flatten_metrics
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import OrderScenario, Scenario, generate_scenario
from dispatch.web.batch import BatchExperimentManager
from dispatch.web.business import ORDER_STATUSES, ROLES, SESSION_TTL, BusinessStore
from dispatch.web.store import RunStore

_REPO_ROOT = Path(__file__).resolve().parents[3]
_DEFAULT_CONFIG = _REPO_ROOT / "configs" / "experiment-smoke.yaml"
_DEFAULT_DATA_DIR = _REPO_ROOT / "results" / "web_state"
_STATIC = Path(__file__).resolve().parent / "static" / "index.html"
SESSION_COOKIE = "dispatch_session"
ROLE_PATTERN = r"^(admin|dispatcher|customer)$"
ORDER_STATUS_PATTERN = r"^(pending|assigned|picked_up|delivering|delivered|timed_out|cancelled)$"


class RunRequest(BaseModel):
    strategy: str = "S3"
    seed: int | None = None
    epsilon: float | None = None


class RunRenameRequest(BaseModel):
    name: str = Field(default="", max_length=80)


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=128)


class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=32, pattern=r"^[A-Za-z0-9_.-]+$")
    display_name: str = Field(min_length=1, max_length=64)
    phone: str = Field(default="", max_length=32)
    role: str = Field(default="customer", pattern=ROLE_PATTERN)
    password: str = Field(min_length=6, max_length=128)
    active: bool = True


class UserUpdate(BaseModel):
    username: str | None = Field(
        default=None, min_length=3, max_length=32, pattern=r"^[A-Za-z0-9_.-]+$"
    )
    display_name: str | None = Field(default=None, min_length=1, max_length=64)
    phone: str | None = Field(default=None, max_length=32)
    role: str | None = Field(default=None, pattern=ROLE_PATTERN)
    active: bool | None = None
    password: str | None = Field(default=None, min_length=6, max_length=128)


class OrderCreate(BaseModel):
    customer_id: int = Field(ge=1)
    pickup_node: int = Field(ge=0)
    dropoff_node: int = Field(ge=0)
    created_s: float = Field(ge=0)
    promised_s: float
    status: str = Field(default="pending", pattern=ORDER_STATUS_PATTERN)
    note: str = Field(default="", max_length=500)


class OrderUpdate(BaseModel):
    customer_id: int | None = Field(default=None, ge=1)
    pickup_node: int | None = Field(default=None, ge=0)
    dropoff_node: int | None = Field(default=None, ge=0)
    created_s: float | None = Field(default=None, ge=0)
    promised_s: float | None = None
    status: str | None = Field(default=None, pattern=ORDER_STATUS_PATTERN)
    note: str | None = Field(default=None, max_length=500)


class OrderDispatchRequest(BaseModel):
    strategy: str = "S3"
    seed: int | None = None
    epsilon: float | None = None
    order_ids: list[int] | None = None


class BatchRequest(BaseModel):
    strategies: list[str] | None = None
    seeds: list[int] | None = None
    epsilons: list[float] | None = None


def _attachment(filename: str) -> dict[str, str]:
    return {"Content-Disposition": f'attachment; filename="{filename}"'}


def create_app(
    config_path: str | Path | None = None, data_dir: str | Path | None = None
) -> FastAPI:
    path = Path(config_path or os.environ.get("DISPATCH_WEB_CONFIG") or _DEFAULT_CONFIG)
    spec: ExperimentSpec = load_experiment_spec(path)
    data_root = Path(data_dir or os.environ.get("DISPATCH_WEB_DATA_DIR") or _DEFAULT_DATA_DIR)
    store = RunStore(data_root / "runs.sqlite3")
    business = BusinessStore(data_root / "business.sqlite3")
    batch = BatchExperimentManager(spec)
    business.ensure_admin(
        os.environ.get("DISPATCH_ADMIN_USERNAME", "admin"),
        os.environ.get("DISPATCH_ADMIN_PASSWORD", "admin123"),
    )
    app = FastAPI(title="dispatch 同城即时配送智能派单系统", version=__version__)
    app.state.spec = spec
    app.state.store = store
    app.state.business = business
    app.state.batch = batch
    network_size = spec.scenario.network_size
    max_node = network_size * network_size
    assets_dir = _STATIC.parent / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    def _session_user(request: Request) -> dict[str, Any]:
        token = request.cookies.get(SESSION_COOKIE)
        if not token:
            raise HTTPException(401, "请先登录")
        user = business.user_for_session(token)
        if user is None:
            raise HTTPException(401, "登录已失效，请重新登录")
        return user

    def _staff(user: dict[str, Any] = Depends(_session_user)) -> dict[str, Any]:
        if user.get("role") not in ("admin", "dispatcher"):
            raise HTTPException(403, "需要运营或管理员权限")
        return user

    def _admin(user: dict[str, Any] = Depends(_session_user)) -> dict[str, Any]:
        if user.get("role") != "admin":
            raise HTTPException(403, "需要管理员权限")
        return user

    def _validate_node(node: int, label: str) -> None:
        if not 0 <= node < max_node:
            raise HTTPException(400, f"{label}越界（0..{max_node - 1}）")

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

    @app.patch("/api/runs/{run_id}")
    def rename_run(
        run_id: str,
        body: RunRenameRequest,
        _: dict[str, Any] = Depends(_admin),
    ) -> dict[str, Any]:
        try:
            return store.rename_run(run_id, body.name.strip())
        except KeyError as exc:
            raise HTTPException(404, f"run not found: {run_id}") from exc

    @app.delete("/api/runs/{run_id}")
    def delete_run(
        run_id: str,
        _: dict[str, Any] = Depends(_admin),
    ) -> dict[str, object]:
        try:
            store.delete_run(run_id)
        except KeyError as exc:
            raise HTTPException(404, f"run not found: {run_id}") from exc
        return {"ok": True}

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

    @app.post("/api/batch/jobs")
    def create_batch_job(body: BatchRequest) -> dict[str, object]:
        try:
            return batch.submit(body.strategies, body.seeds, body.epsilons)
        except ValueError as exc:
            raise HTTPException(400, str(exc)) from exc

    @app.get("/api/batch/jobs")
    def list_batch_jobs() -> list[dict[str, Any]]:
        return batch.list_jobs()

    @app.get("/api/batch/jobs/{job_id}")
    def get_batch_job(job_id: str) -> dict[str, object]:
        try:
            return batch.get(job_id)
        except KeyError as exc:
            raise HTTPException(404, f"批量任务不存在: {job_id}") from exc

    def _done_batch_job(job_id: str) -> dict[str, Any]:
        try:
            job = batch.get(job_id)
        except KeyError as exc:
            raise HTTPException(404, f"批量任务不存在: {job_id}") from exc
        if job["status"] != "done":
            raise HTTPException(409, f"批量任务尚未完成: {job['status']}")
        return job

    @app.get("/api/batch/jobs/{job_id}/export.json")
    def export_batch_json(job_id: str) -> JSONResponse:
        job = _done_batch_job(job_id)
        return JSONResponse(content=job, headers=_attachment(f"{job_id}.json"))

    @app.get("/api/batch/jobs/{job_id}/export.csv")
    def export_batch_csv(job_id: str) -> Response:
        job = _done_batch_job(job_id)
        results = job.get("results") or {}
        rows = results.get("summary_table", [])
        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow(["epsilon", "strategy", "n", "metric", "mean", "ci95_half"])
        for row in rows:
            for metric, values in row.get("metrics", {}).items():
                writer.writerow(
                    [
                        row.get("epsilon"),
                        row.get("strategy"),
                        row.get("n"),
                        metric,
                        values.get("mean"),
                        values.get("ci95_half"),
                    ]
                )
        return Response(
            content="\ufeff" + buffer.getvalue(),
            media_type="text/csv; charset=utf-8",
            headers=_attachment(f"{job_id}-summary.csv"),
        )

    @app.post("/api/auth/login")
    def auth_login(body: LoginRequest, response: Response) -> dict[str, object]:
        user = business.authenticate(body.username, body.password)
        if user is None:
            raise HTTPException(401, "用户名或密码错误")
        token = business.create_session(int(user["id"]))
        response.set_cookie(
            SESSION_COOKIE,
            token,
            max_age=int(SESSION_TTL.total_seconds()),
            httponly=True,
            samesite="lax",
            path="/",
        )
        return {"user": user}

    @app.post("/api/auth/logout")
    def auth_logout(request: Request, response: Response) -> dict[str, object]:
        token = request.cookies.get(SESSION_COOKIE)
        if token:
            business.delete_session(token)
        response.delete_cookie(SESSION_COOKIE, path="/")
        return {"ok": True}

    @app.get("/api/auth/me")
    def auth_me(request: Request) -> dict[str, object]:
        token = request.cookies.get(SESSION_COOKIE)
        user = business.user_for_session(token) if token else None
        return {"user": user}

    @app.get("/api/users")
    def list_users(
        role: str | None = Query(default=None),
        _: dict[str, Any] = Depends(_admin),
    ) -> list[dict[str, Any]]:
        if role is not None and role not in ROLES:
            raise HTTPException(400, f"未知角色: {role}")
        return business.list_users(role=role)

    @app.get("/api/users/{user_id}")
    def get_user(user_id: int, _: dict[str, Any] = Depends(_admin)) -> dict[str, Any]:
        try:
            return business.get_user(user_id)
        except KeyError as exc:
            raise HTTPException(404, f"用户不存在: {user_id}") from exc

    @app.post("/api/users")
    def create_user(body: UserCreate, _: dict[str, Any] = Depends(_admin)) -> dict[str, Any]:
        try:
            return business.create_user(
                username=body.username,
                display_name=body.display_name,
                phone=body.phone,
                role=body.role,
                password=body.password,
                active=body.active,
            )
        except ValueError as exc:
            raise HTTPException(409, str(exc)) from exc

    @app.patch("/api/users/{user_id}")
    def update_user(
        user_id: int,
        body: UserUpdate,
        admin: dict[str, Any] = Depends(_admin),
    ) -> dict[str, Any]:
        try:
            target = business.get_user(user_id)
        except KeyError as exc:
            raise HTTPException(404, f"用户不存在: {user_id}") from exc
        new_role = body.role if body.role is not None else target["role"]
        new_active = body.active if body.active is not None else target["active"]
        if (
            target["role"] == "admin"
            and target["active"]
            and (new_role != "admin" or not new_active)
            and business.count_active_admins() <= 1
        ):
            raise HTTPException(400, "不能停用或降级最后一个活跃管理员")
        if user_id == int(admin["id"]) and (new_role != "admin" or not new_active):
            raise HTTPException(400, "不能停用或降级当前登录的管理员")
        if (
            target["role"] == "customer"
            and new_role != "customer"
            and int(target.get("order_count", 0)) > 0
        ):
            raise HTTPException(409, "该用户存在订单，不能修改角色")
        try:
            return business.update_user(
                user_id,
                username=body.username,
                display_name=body.display_name,
                phone=body.phone,
                role=body.role,
                active=body.active,
                password=body.password,
            )
        except ValueError as exc:
            raise HTTPException(409, str(exc)) from exc

    @app.delete("/api/users/{user_id}")
    def delete_user(user_id: int, admin: dict[str, Any] = Depends(_admin)) -> dict[str, object]:
        try:
            target = business.get_user(user_id)
        except KeyError as exc:
            raise HTTPException(404, f"用户不存在: {user_id}") from exc
        if user_id == int(admin["id"]):
            raise HTTPException(400, "不能删除当前登录用户")
        if target["role"] == "admin" and target["active"] and business.count_active_admins() <= 1:
            raise HTTPException(400, "不能删除最后一个活跃管理员")
        try:
            business.delete_user(user_id)
        except ValueError as exc:
            raise HTTPException(409, str(exc)) from exc
        return {"ok": True}

    @app.get("/api/customers")
    def list_customers(_: dict[str, Any] = Depends(_staff)) -> list[dict[str, Any]]:
        return business.list_users(role="customer")

    @app.get("/api/orders")
    def list_orders(
        customer_id: int | None = Query(default=None, ge=1),
        status: str | None = Query(default=None),
        _: dict[str, Any] = Depends(_staff),
    ) -> list[dict[str, Any]]:
        if status is not None and status not in ORDER_STATUSES:
            raise HTTPException(400, f"未知订单状态: {status}")
        return business.list_orders(customer_id=customer_id, status=status)

    @app.post("/api/orders/dispatch")
    def dispatch_orders(
        body: OrderDispatchRequest,
        _: dict[str, Any] = Depends(_staff),
    ) -> dict[str, object]:
        if body.strategy not in DEFAULT_REGISTRY:
            raise HTTPException(400, f"未知策略 {body.strategy!r}")
        seed = body.seed if body.seed is not None else spec.seeds[0]
        epsilon = body.epsilon if body.epsilon is not None else spec.epsilons[0]
        if epsilon < 0:
            raise HTTPException(400, "epsilon 不能为负")
        if body.order_ids is not None:
            requested_ids = list(dict.fromkeys(body.order_ids))
            if not requested_ids:
                raise HTTPException(400, "order_ids 不能为空")
            selected: list[dict[str, Any]] = []
            for order_id in requested_ids:
                try:
                    order = business.get_order(order_id)
                except KeyError as exc:
                    raise HTTPException(404, f"订单不存在: {order_id}") from exc
                if order["status"] != "pending":
                    raise HTTPException(
                        400,
                        f"仅 pending 订单可派单，订单 #{order_id} 当前为 {order['status']}",
                    )
                selected.append(order)
        else:
            selected = business.list_orders(status="pending")
            if not selected:
                raise HTTPException(400, "没有 pending 订单")
            selected = sorted(
                selected,
                key=lambda item: (float(item["created_s"]), int(item["id"])),
            )
        horizon = float(spec.scenario.horizon_s)
        for order in selected:
            if float(order["created_s"]) >= horizon:
                raise HTTPException(
                    400,
                    f"订单 #{order['id']} 下单时间超过当前仿真 horizon ({horizon:g}s)",
                )

        base = generate_scenario(replace(spec.scenario, seed=seed))
        prep_s = spec.scenario.meal_prep_mean_s
        orders = tuple(
            OrderScenario(
                order=Order(
                    order_id=int(order["id"]),
                    pickup_node=int(order["pickup_node"]),
                    dropoff_node=int(order["dropoff_node"]),
                    created_at=float(order["created_s"]),
                    promised_at=float(order["promised_s"]),
                ),
                true_ready_at=float(order["created_s"]) + prep_s,
                cancel_at=None,
            )
            for order in selected
        )
        scenario = Scenario(
            config=base.config,
            seed_set=base.seed_set,
            network=base.network,
            riders=base.riders,
            orders=orders,
            snapshots=base.snapshots,
        )
        try:
            result = run_simulation(scenario, body.strategy, epsilon=epsilon)
        except ValueError as exc:
            raise HTTPException(400, str(exc)) from exc
        run_id, _ = store.add(result)
        by_id = result.order_by_id()
        statuses: dict[int, str] = {}
        for order in selected:
            order_id = int(order["id"])
            record = by_id.get(order_id)
            if record is not None:
                statuses[order_id] = record.state.value
        business.set_order_statuses(statuses)
        return {
            "run": store.get_summary(run_id),
            "order_ids": [int(order["id"]) for order in selected],
        }

    @app.get("/api/orders/{order_id}")
    def get_order(order_id: int, _: dict[str, Any] = Depends(_staff)) -> dict[str, Any]:
        try:
            return business.get_order(order_id)
        except KeyError as exc:
            raise HTTPException(404, f"订单不存在: {order_id}") from exc

    @app.post("/api/orders")
    def create_order(body: OrderCreate, _: dict[str, Any] = Depends(_staff)) -> dict[str, Any]:
        _validate_node(body.pickup_node, "取货节点")
        _validate_node(body.dropoff_node, "送达节点")
        try:
            return business.create_order(
                customer_id=body.customer_id,
                pickup_node=body.pickup_node,
                dropoff_node=body.dropoff_node,
                created_s=body.created_s,
                promised_s=body.promised_s,
                status=body.status,
                note=body.note,
            )
        except ValueError as exc:
            raise HTTPException(400, str(exc)) from exc

    @app.patch("/api/orders/{order_id}")
    def update_order(
        order_id: int,
        body: OrderUpdate,
        _: dict[str, Any] = Depends(_staff),
    ) -> dict[str, Any]:
        if body.pickup_node is not None:
            _validate_node(body.pickup_node, "取货节点")
        if body.dropoff_node is not None:
            _validate_node(body.dropoff_node, "送达节点")
        try:
            return business.update_order(
                order_id,
                customer_id=body.customer_id,
                pickup_node=body.pickup_node,
                dropoff_node=body.dropoff_node,
                created_s=body.created_s,
                promised_s=body.promised_s,
                status=body.status,
                note=body.note,
            )
        except KeyError as exc:
            raise HTTPException(404, f"订单不存在: {order_id}") from exc
        except ValueError as exc:
            raise HTTPException(400, str(exc)) from exc

    @app.delete("/api/orders/{order_id}")
    def delete_order(order_id: int, _: dict[str, Any] = Depends(_staff)) -> dict[str, object]:
        try:
            business.delete_order(order_id)
        except KeyError as exc:
            raise HTTPException(404, f"订单不存在: {order_id}") from exc
        return {"ok": True}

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
