"""SQLite 持久化的运行历史存储（Web MVP 用，替代纯内存 dict）。

保存每次运行的摘要、指标、完整回放帧、所有订单的派单解释，服务重启后仍可查看与导出。
只做本地单进程使用；使用标准库 sqlite3，不依赖 PostgreSQL。
"""

from __future__ import annotations

import json
import sqlite3
import threading
from datetime import datetime
from pathlib import Path
from typing import Any, cast

from dispatch.experiment.metrics import compute_metrics
from dispatch.simulation.replay import ReplayPlayer, explanation_for_order
from dispatch.simulation.result import SimulationResult


def _build_payload(result: SimulationResult, metrics: dict[str, object]) -> dict[str, Any]:
    player = ReplayPlayer(result)
    frames = player.frames()
    replay = {
        "network_size": int(cast(int, result.extra.get("network_size", 60))),
        "order_count": len(result.orders),
        "total_frames": len(frames),
        "orders": [
            {
                "order_id": rec.order_id,
                "pickup_node": rec.order.pickup_node,
                "dropoff_node": rec.order.dropoff_node,
                "created_at": rec.order.created_at,
                "promised_at": rec.order.promised_at,
                "state": rec.state.value,
            }
            for rec in result.orders
        ],
        "frames": [frame.to_dict() for frame in frames],
    }
    explanations = {
        str(rec.order_id): explanation_for_order(result, rec.order_id) for rec in result.orders
    }
    return {
        "run_id": None,
        "created_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "strategy": result.strategy,
        "seed": result.seed,
        "epsilon": result.epsilon,
        "end_time": result.end_time,
        "event_count": len(result.events),
        "decision_count": len(result.dispatch_records),
        "metrics": metrics,
        "replay": replay,
        "explanations": explanations,
        "order_ids": [rec.order_id for rec in result.orders],
    }


class RunStore:
    """本地 SQLite 持久化运行记录。"""

    def __init__(self, db_path: str | Path) -> None:
        self.path = Path(db_path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()
        self._conn = sqlite3.connect(str(self.path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        with self._lock, self._conn:
            self._conn.execute("PRAGMA journal_mode=WAL")
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS runs (
                    seq INTEGER PRIMARY KEY AUTOINCREMENT,
                    run_id TEXT UNIQUE,
                    created_at TEXT NOT NULL,
                    strategy TEXT NOT NULL,
                    seed INTEGER NOT NULL,
                    epsilon REAL NOT NULL,
                    k1 REAL,
                    name TEXT NOT NULL DEFAULT '',
                    payload_json TEXT NOT NULL
                )
                """
            )
            columns = [
                str(row["name"])
                for row in self._conn.execute("PRAGMA table_info(runs)").fetchall()
            ]
            if "name" not in columns:
                self._conn.execute("ALTER TABLE runs ADD COLUMN name TEXT NOT NULL DEFAULT ''")

    def add(self, result: SimulationResult) -> tuple[str, dict[str, Any]]:
        metrics = compute_metrics(result)
        payload = _build_payload(result, metrics)
        k1 = metrics.get("K1_on_time_rate")
        with self._lock, self._conn:
            cur = self._conn.execute(
                "INSERT INTO runs(run_id,created_at,strategy,seed,epsilon,k1,payload_json) "
                "VALUES(NULL,?,?,?,?,?,?)",
                (
                    payload["created_at"],
                    result.strategy,
                    result.seed,
                    result.epsilon,
                    float(k1) if isinstance(k1, (int, float)) else None,
                    "{}",
                ),
            )
            if cur.lastrowid is None:  # pragma: no cover - sqlite 正常 INSERT 会返回
                raise RuntimeError("SQLite 未返回自增 run 序号")
            seq = int(cur.lastrowid)
            run_id = f"run-{seq:04d}"
            payload["run_id"] = run_id
            self._conn.execute(
                "UPDATE runs SET run_id=?, payload_json=? WHERE seq=?",
                (run_id, json.dumps(payload, ensure_ascii=False), seq),
            )
        return run_id, payload

    def get_payload(self, run_id: str) -> dict[str, Any]:
        with self._lock:
            row = self._conn.execute(
                "SELECT name, payload_json FROM runs WHERE run_id=?", (run_id,)
            ).fetchone()
        if row is None:
            raise KeyError(run_id)
        payload = cast(dict[str, Any], json.loads(row["payload_json"]))
        payload["name"] = str(row["name"] or "")
        return payload

    def get_summary(self, run_id: str) -> dict[str, Any]:
        payload = self.get_payload(run_id)
        return {
            "run_id": payload["run_id"],
            "name": payload.get("name", ""),
            "created_at": payload["created_at"],
            "strategy": payload["strategy"],
            "seed": payload["seed"],
            "epsilon": payload["epsilon"],
            "end_time": payload["end_time"],
            "event_count": payload["event_count"],
            "decision_count": payload["decision_count"],
            "metrics": payload["metrics"],
        }

    def list_runs(self) -> list[dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT run_id, created_at, strategy, seed, epsilon, k1, name "
                "FROM runs ORDER BY seq DESC"
            ).fetchall()
        return [dict(row) for row in rows]

    def rename_run(self, run_id: str, name: str) -> dict[str, Any]:
        with self._lock, self._conn:
            cur = self._conn.execute(
                "UPDATE runs SET name=? WHERE run_id=?", (name, run_id)
            )
            if cur.rowcount == 0:
                raise KeyError(run_id)
        return self.get_summary(run_id)

    def delete_run(self, run_id: str) -> None:
        with self._lock, self._conn:
            cur = self._conn.execute("DELETE FROM runs WHERE run_id=?", (run_id,))
            if cur.rowcount == 0:
                raise KeyError(run_id)

    def get_replay(
        self, run_id: str, *, decisions_only: bool = False, limit: int = 2000
    ) -> dict[str, Any]:
        payload = self.get_payload(run_id)
        replay = payload["replay"]
        frames = replay["frames"]
        if decisions_only:
            frames = [frame for frame in frames if frame.get("kind") == "dispatch_tick"]
        truncated = len(frames) > limit
        return {
            "run_id": run_id,
            "network_size": replay["network_size"],
            "order_count": replay["order_count"],
            "total_frames": len(frames),
            "truncated": truncated,
            "orders": replay["orders"],
            "frames": frames[:limit],
        }

    def get_explanation(self, run_id: str, order_id: int) -> dict[str, Any]:
        payload = self.get_payload(run_id)
        if order_id not in payload["order_ids"]:
            raise KeyError(order_id)
        return {
            "run_id": run_id,
            "order_id": order_id,
            "attempts": payload["explanations"].get(str(order_id), []),
        }

    def export_metrics(self, run_id: str) -> dict[str, object]:
        return cast(dict[str, object], self.get_payload(run_id)["metrics"])

    def close(self) -> None:
        with self._lock:
            self._conn.close()
