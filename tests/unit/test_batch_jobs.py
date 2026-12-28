"""Web 批量实验后台任务 API 测试。"""

from __future__ import annotations

import time
from pathlib import Path

from fastapi.testclient import TestClient

from dispatch.web.app import create_app

REPO = Path(__file__).resolve().parents[2]
SMOKE = REPO / "configs" / "experiment-smoke.yaml"


def test_batch_job_runs_exports_and_validates(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        assert client.post(
            "/api/batch/jobs",
            json={"strategies": ["NOPE"], "seeds": [101], "epsilons": [0.1]},
        ).status_code == 400
        assert client.post(
            "/api/batch/jobs",
            json={"strategies": ["S0"], "seeds": [], "epsilons": [0.1]},
        ).status_code == 400
        assert client.post(
            "/api/batch/jobs",
            json={
                "strategies": ["S0", "S1", "S2", "S3"],
                "seeds": list(range(100, 160)),
                "epsilons": [0.1],
            },
        ).status_code == 400

        submitted = client.post(
            "/api/batch/jobs",
            json={"strategies": ["S0", "S1"], "seeds": [101], "epsilons": [0.1]},
        )
        assert submitted.status_code == 200, submitted.text
        job_id = submitted.json()["job_id"]
        assert submitted.json()["total"] == 2

        job = submitted.json()
        deadline = time.time() + 30
        while job["status"] in {"queued", "running"} and time.time() < deadline:
            time.sleep(0.05)
            job = client.get(f"/api/batch/jobs/{job_id}").json()
        assert job["status"] == "done", job.get("error")
        assert job["completed"] == 2
        results = job["results"]
        assert results is not None
        assert len(results["summaries"]) == 2
        assert len(results["aggregate"]) > 0
        assert len(results["summary_table"]) == 2
        assert {
            (row["strategy"], row["epsilon"]) for row in results["summary_table"]
        } == {("S0", 0.1), ("S1", 0.1)}
        assert all("K1_on_time_rate" in row["metrics"] for row in results["summary_table"])

        listing = client.get("/api/batch/jobs").json()
        assert any(item["job_id"] == job_id for item in listing)
        assert "results" not in next(item for item in listing if item["job_id"] == job_id)

        exported = client.get(f"/api/batch/jobs/{job_id}/export.json")
        assert exported.status_code == 200
        assert exported.json()["job_id"] == job_id
        csv = client.get(f"/api/batch/jobs/{job_id}/export.csv")
        assert csv.status_code == 200
        assert "K1_on_time_rate" in csv.text
        assert "epsilon,strategy,n,metric,mean,ci95_half" in csv.text
        assert client.get("/api/batch/jobs/nope").status_code == 404
