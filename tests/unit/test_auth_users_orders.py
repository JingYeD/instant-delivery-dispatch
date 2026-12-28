"""用户登录、用户管理与订单 CRUD 的后端集成测试。"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from fastapi.testclient import TestClient

from dispatch.web.app import create_app
from dispatch.web.business import hash_password, verify_password

REPO = Path(__file__).resolve().parents[2]
SMOKE = REPO / "configs" / "experiment-smoke.yaml"


def _login(
    client: TestClient, username: str = "admin", password: str = "admin123"
) -> dict[str, Any]:
    response = client.post("/api/auth/login", json={"username": username, "password": password})
    assert response.status_code == 200, response.text
    user = response.json()["user"]
    assert isinstance(user, dict)
    return user


def _make_user(
    client: TestClient,
    username: str,
    role: str = "customer",
    password: str = "secret1",
) -> dict[str, Any]:
    response = client.post(
        "/api/users",
        json={
            "username": username,
            "display_name": username.title(),
            "phone": "13800000000",
            "role": role,
            "password": password,
            "active": True,
        },
    )
    assert response.status_code == 200, response.text
    user = response.json()
    assert isinstance(user, dict)
    return user


def test_password_hash_roundtrip() -> None:
    encoded = hash_password("secret1")
    assert encoded != "secret1"
    assert encoded.startswith("pbkdf2_sha256$")
    assert verify_password("secret1", encoded)
    assert not verify_password("wrong", encoded)


def test_auth_login_me_logout(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        assert client.get("/api/auth/me").json()["user"] is None
        assert client.get("/api/users").status_code == 401
        wrong = client.post(
            "/api/auth/login", json={"username": "admin", "password": "wrong"}
        )
        assert wrong.status_code == 401

        admin = _login(client)
        assert admin["username"] == "admin" and admin["role"] == "admin"

        me = client.get("/api/auth/me")
        assert me.status_code == 200
        assert me.json()["user"]["id"] == admin["id"]

        assert client.post("/api/auth/logout").status_code == 200
        assert client.get("/api/auth/me").json()["user"] is None


def test_user_crud_and_admin_guards(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        admin = _login(client)
        alice = _make_user(client, "alice")
        assert alice["role"] == "customer" and alice["active"] is True
        assert "password_hash" not in alice
        assert alice["order_count"] == 0

        duplicate = client.post(
            "/api/users",
            json={
                "username": "alice",
                "display_name": "Alice 2",
                "role": "customer",
                "password": "secret1",
            },
        )
        assert duplicate.status_code == 409

        updated = client.patch(
            f"/api/users/{alice['id']}",
            json={"display_name": "Alice Chen", "phone": "13900000000"},
        )
        assert updated.status_code == 200
        assert updated.json()["display_name"] == "Alice Chen"
        assert updated.json()["phone"] == "13900000000"

        users = client.get("/api/users").json()
        assert [user["username"] for user in users] == ["admin", "alice"]

        assert client.patch(
            f"/api/users/{admin['id']}", json={"active": False}
        ).status_code == 400
        assert client.patch(
            f"/api/users/{admin['id']}", json={"role": "customer"}
        ).status_code == 400
        assert client.delete(f"/api/users/{admin['id']}").status_code == 400

        assert client.delete(f"/api/users/{alice['id']}").status_code == 200
        assert client.get(f"/api/users/{alice['id']}").status_code == 404


def test_order_crud_validation_and_delete_guard(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        admin = _login(client)
        alice = _make_user(client, "alice")
        payload = {
            "customer_id": alice["id"],
            "pickup_node": 0,
            "dropoff_node": 1,
            "created_s": 0,
            "promised_s": 2700,
            "status": "pending",
            "note": "少冰",
        }

        created = client.post("/api/orders", json=payload)
        assert created.status_code == 200, created.text
        order = created.json()
        assert order["customer_id"] == alice["id"]
        assert order["customer_name"] == "Alice"
        assert order["status"] == "pending"

        listing = client.get("/api/orders").json()
        assert [item["id"] for item in listing] == [order["id"]]
        assert client.get(f"/api/orders?customer_id={alice['id']}").json()[0]["id"] == order["id"]
        assert client.get("/api/orders?status=pending").json()[0]["id"] == order["id"]
        assert client.get("/api/orders?status=pending").json()[0]["note"] == "少冰"

        assert client.post("/api/orders", json={**payload, "dropoff_node": 0}).status_code == 400
        bad_time = client.post(
            "/api/orders", json={**payload, "created_s": 10, "promised_s": 0}
        )
        assert bad_time.status_code == 400
        assert client.post("/api/orders", json={**payload, "pickup_node": 144}).status_code == 400
        assert client.post(
            "/api/orders", json={**payload, "customer_id": admin["id"]}
        ).status_code == 400

        updated = client.patch(
            f"/api/orders/{order['id']}",
            json={"status": "delivered", "note": "已送达", "promised_s": 3600},
        )
        assert updated.status_code == 200
        assert updated.json()["status"] == "delivered"
        assert updated.json()["note"] == "已送达"

        assert client.delete(f"/api/users/{alice['id']}").status_code == 409
        assert client.delete(f"/api/orders/{order['id']}").status_code == 200
        assert client.delete(f"/api/orders/{order['id']}").status_code == 404
        assert client.delete(f"/api/users/{alice['id']}").status_code == 200


def test_dispatch_pending_orders_creates_run_and_updates_statuses(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as client:
        _login(client)
        alice = _make_user(client, "alice")
        base = {
            "customer_id": alice["id"],
            "pickup_node": 0,
            "dropoff_node": 1,
            "created_s": 0,
            "promised_s": 900,
            "status": "pending",
            "note": "台账派单",
        }
        first = client.post("/api/orders", json=base).json()
        second = client.post("/api/orders", json=base).json()

        dispatched = client.post(
            "/api/orders/dispatch", json={"strategy": "S3", "order_ids": [first["id"]]}
        )
        assert dispatched.status_code == 200, dispatched.text
        data = dispatched.json()
        run = data["run"]
        assert data["order_ids"] == [first["id"]]
        assert run["run_id"].startswith("run-")
        assert run["metrics"]["total_orders"] == 1
        assert len(client.get(f"/api/runs/{run['run_id']}/replay").json()["orders"]) == 1
        first_after = client.get(f"/api/orders/{first['id']}").json()
        assert first_after["status"] in {"delivered", "timed_out"}
        assert client.get(f"/api/orders/{second['id']}").json()["status"] == "pending"
        assert client.post(
            "/api/orders/dispatch", json={"order_ids": [first["id"]]}
        ).status_code == 400

        more = client.post("/api/orders/dispatch", json={"strategy": "S0"})
        assert more.status_code == 200, more.text
        more_data = more.json()
        assert more_data["order_ids"] == [second["id"]]
        assert more_data["run"]["metrics"]["total_orders"] == 1

        assert client.post("/api/orders/dispatch", json={}).status_code == 400
        late = client.post(
            "/api/orders",
            json={**base, "created_s": 600, "promised_s": 1200},
        ).json()
        assert client.post(
            "/api/orders/dispatch", json={"order_ids": [late["id"]]}
        ).status_code == 400
        assert client.post(
            "/api/orders/dispatch", json={"strategy": "NOPE"}
        ).status_code == 400


def test_dispatcher_permissions_and_password_update(tmp_path: Path) -> None:
    app = create_app(SMOKE, data_dir=tmp_path)
    with TestClient(app) as admin:
        _login(admin)
        alice = _make_user(admin, "alice")
        dana = _make_user(admin, "dana", role="dispatcher", password="dispatcher1")

        with TestClient(app) as dispatcher:
            assert dispatcher.post(
                "/api/auth/login", json={"username": "dana", "password": "dispatcher1"}
            ).status_code == 200
            assert dispatcher.get("/api/users").status_code == 403
            assert dispatcher.get("/api/orders").status_code == 200
            assert dispatcher.get("/api/customers").status_code == 200
            order = dispatcher.post(
                "/api/orders",
                json={
                    "customer_id": alice["id"],
                    "pickup_node": 0,
                    "dropoff_node": 1,
                    "created_s": 0,
                    "promised_s": 2700,
                },
            )
            assert order.status_code == 200
            assert dispatcher.post(
                "/api/users",
                json={
                    "username": "blocked",
                    "display_name": "Blocked",
                    "role": "customer",
                    "password": "secret1",
                },
            ).status_code == 403

        assert admin.patch(
            f"/api/users/{dana['id']}", json={"password": "newpass1"}
        ).status_code == 200
        with TestClient(app) as login:
            assert login.post(
                "/api/auth/login", json={"username": "dana", "password": "dispatcher1"}
            ).status_code == 401
            assert login.post(
                "/api/auth/login", json={"username": "dana", "password": "newpass1"}
            ).status_code == 200
