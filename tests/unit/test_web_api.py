"""FastAPI 内部 API、SQLite 历史持久化、导出与调度台静态页面的集成测试。"""

from __future__ import annotations

import re
from pathlib import Path

from fastapi.testclient import TestClient

from dispatch.web.app import create_app
from dispatch.web.store import RunStore

REPO = Path(__file__).resolve().parents[2]
SMOKE = REPO / "configs" / "experiment-smoke.yaml"


def test_dashboard_page_is_served(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        r = client.get("/")
        assert r.status_code == 200
        html = r.text
        # Vue 3 + Vite SPA：入口页只放挂载点与构建产物引用，界面文案在 JS 包里。
        assert 'id="app"' in html and "同城即时配送" in html
        asset_paths = re.findall(r'(?:src|href)="(/assets/[^"]+)"', html)
        assert asset_paths and any(p.endswith(".js") for p in asset_paths)
        for path in asset_paths:
            asset = client.get(path)
            assert asset.status_code == 200 and len(asset.content) > 0
        js = client.get(next(p for p in asset_paths if p.endswith(".js")))
        assert js.status_code == 200
        js_text = js.text
        for needle in (
            "智能派单台", "canvas", "运行 S0–S3 对比", "运行选中的策略",
            "策略配置与运行", "结果概览", "策略对比", "轨迹回放与派单解释",
            "当前回放对象", "订单列表", "历史运行记录", "导出当前运行",
        ):
            assert needle in js_text
        legacy = client.get("/legacy")
        assert legacy.status_code == 200 and "canvas" in legacy.text
        h = client.get("/api/health").json()
        assert h["status"] == "ok" and h["version"] and h["history"] == 0
        icon = client.get("/favicon.ico")
        assert icon.status_code == 200 and icon.headers["content-type"].startswith("image/svg+xml")
        cfg = client.get("/api/config").json()
        assert cfg["name"] == "smoke" and "S3" in cfg["strategies"]
        assert cfg["scenario"]["network_size"] == 12


def test_run_replay_and_explanation_endpoints(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        # 未知策略 / 非法参数 / 不存在的运行
        assert client.post("/api/runs", json={"strategy": "NOPE"}).status_code == 400
        assert client.post("/api/runs", json={"strategy": "S3", "epsilon": -1}).status_code == 400
        assert client.get("/api/runs/nope").status_code == 404
        assert client.get("/api/runs/nope/replay").status_code == 404

        resp = client.post("/api/runs", json={"strategy": "S3", "seed": 101, "epsilon": 0.1})
        assert resp.status_code == 200
        data = resp.json()
        run_id = data["run_id"]
        assert run_id == "run-0001"
        assert data["strategy"] == "S3" and data["seed"] == 101
        assert "K1_on_time_rate" in data["metrics"] and data["event_count"] > 0
        assert data["metrics"]["total_orders"] > 0
        listing = client.get("/api/runs").json()
        assert any(x["run_id"] == run_id for x in listing)
        assert client.get("/api/health").json()["history"] == 1
        detail = client.get(f"/api/runs/{run_id}").json()
        assert detail["metrics"]["total_orders"] == data["metrics"]["total_orders"]

        replay = client.get(f"/api/runs/{run_id}/replay").json()
        assert replay["run_id"] == run_id and replay["network_size"] == 12
        assert replay["total_frames"] == data["event_count"]
        assert len(replay["frames"]) == replay["total_frames"] and not replay["truncated"]
        assert len(replay["orders"]) == data["metrics"]["total_orders"]
        first = replay["frames"][0]
        assert "order_states" in first and "rider_positions" in first
        assert "order_id" in first and "rider_id" in first
        decisions = client.get(f"/api/runs/{run_id}/replay", params={"decisions_only": True}).json()
        assert all(f["kind"] == "dispatch_tick" for f in decisions["frames"])
        limited = client.get(f"/api/runs/{run_id}/replay", params={"limit": 3}).json()
        assert limited["truncated"] and len(limited["frames"]) == 3

        store: RunStore = app.state.store
        payload = store.get_payload(run_id)
        assigned_id = next(int(k) for k, v in payload["explanations"].items() if v)
        ex = client.get(f"/api/runs/{run_id}/explanations/{assigned_id}").json()
        assert ex["order_id"] == assigned_id and ex["attempts"]
        assert "breakdown" in ex["attempts"][0]
        assert client.get(f"/api/runs/{run_id}/explanations/999999").status_code == 404

        # 导出接口
        mj = client.get(f"/api/runs/{run_id}/export/metrics.json")
        assert (
            mj.status_code == 200
            and mj.json()["K1_on_time_rate"] == data["metrics"]["K1_on_time_rate"]
        )
        assert "attachment" in mj.headers["content-disposition"]
        mc = client.get(f"/api/runs/{run_id}/export/metrics.csv")
        assert mc.status_code == 200 and "text/csv" in mc.headers["content-type"]
        assert "K1_on_time_rate" in mc.content.decode("utf-8-sig")
        rj = client.get(f"/api/runs/{run_id}/export/replay.json").json()
        assert len(rj["frames"]) == data["event_count"] and rj["run_id"] == run_id
        whole = client.get(f"/api/runs/{run_id}/export/result.json").json()
        assert whole["metrics"] == data["metrics"] and "replay" in whole and "explanations" in whole
        ej = client.get(f"/api/runs/{run_id}/export/explanation/{assigned_id}.json").json()
        assert ej["order_id"] == assigned_id and ej["attempts"]
        assert client.get(f"/api/runs/{run_id}/export/explanation/999999.json").status_code == 404


def test_reassignment_strategy_runs_via_web_api(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        resp = client.post("/api/runs", json={"strategy": "S3r", "seed": 101, "epsilon": 0.1})
        assert resp.status_code == 200
        data = resp.json()
        assert data["strategy"] == "S3r"
        # smoke seed 101 上 S3r 有可观察的改派（与 CLI 结果一致）
        assert data["metrics"]["K6_mean_reassignment"] > 0


def test_history_survives_app_restart(tmp_path: Path) -> None:
    data_dir = tmp_path / "web_state"
    app1 = create_app(SMOKE, data_dir=data_dir)
    with TestClient(app1) as client:
        r = client.post("/api/runs", json={"strategy": "S1", "seed": 102, "epsilon": 0.2})
        assert r.status_code == 200
        saved = r.json()
        rid = saved["run_id"]
        assert rid == "run-0001"
    app1.state.store.close()
    assert (data_dir / "runs.sqlite3").is_file()

    app2 = create_app(SMOKE, data_dir=data_dir)
    with TestClient(app2) as client:
        listing = client.get("/api/runs").json()
        assert [x["run_id"] for x in listing] == [rid]
        assert listing[0]["strategy"] == "S1" and listing[0]["seed"] == 102
        again = client.get(f"/api/runs/{rid}").json()
        assert again["metrics"] == saved["metrics"] and again["event_count"] == saved["event_count"]
        replay = client.get(f"/api/runs/{rid}/replay").json()
        assert replay["total_frames"] == saved["event_count"] and len(replay["frames"]) >= 1
        payload = app2.state.store.get_payload(rid)
        assigned_id = next(int(k) for k, v in payload["explanations"].items() if v)
        ex = client.get(f"/api/runs/{rid}/explanations/{assigned_id}").json()
        assert ex["attempts"]
        # 新运行接着编号，不覆盖旧记录
        r2 = client.post("/api/runs", json={"strategy": "S3", "seed": 101, "epsilon": 0.1})
        assert r2.json()["run_id"] == "run-0002"
        assert [x["run_id"] for x in client.get("/api/runs").json()] == ["run-0002", "run-0001"]
    app2.state.store.close()


def test_run_history_rename_and_delete_requires_admin(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        created = client.post("/api/runs", json={"strategy": "S3", "seed": 101, "epsilon": 0.1})
        assert created.status_code == 200
        run_id = created.json()["run_id"]
        assert client.get("/api/runs").json()[0]["created_at"]

        assert client.patch(f"/api/runs/{run_id}", json={"name": "x"}).status_code == 401
        assert client.delete(f"/api/runs/{run_id}").status_code == 401
        assert client.post(
            "/api/auth/login", json={"username": "admin", "password": "admin123"}
        ).status_code == 200

        renamed = client.patch(f"/api/runs/{run_id}", json={"name": " 工作日基线 "})
        assert renamed.status_code == 200
        assert renamed.json()["name"] == "工作日基线"
        assert client.get(f"/api/runs/{run_id}").json()["name"] == "工作日基线"
        assert client.get(f"/api/runs/{run_id}/export/result.json").json()["name"] == "工作日基线"
        assert client.get("/api/runs").json()[0]["name"] == "工作日基线"

        assert client.delete(f"/api/runs/{run_id}").status_code == 200
        assert client.get(f"/api/runs/{run_id}").status_code == 404
        assert client.get("/api/runs").json() == []
