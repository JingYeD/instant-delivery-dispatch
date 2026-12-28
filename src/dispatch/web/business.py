"""Web 扩展业务数据：用户、会话与订单（SQLite，本地单进程 MVP）。

这是原 MVP 范围外的新增后台能力：
- 用户登录（PBKDF2 密码哈希 + 会话 Cookie）与用户 CRUD；
- 订单 CRUD，订单关联 customer 角色用户；
- 不依赖外部数据库；与 runs.sqlite3 分文件存储。
"""

from __future__ import annotations

import hashlib
import hmac
import math
import secrets
import sqlite3
import threading
from collections.abc import Mapping
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

ROLES = ("admin", "dispatcher", "customer")
ORDER_STATUSES = (
    "pending",
    "assigned",
    "picked_up",
    "delivering",
    "delivered",
    "timed_out",
    "cancelled",
)
PBKDF2_ITERATIONS = 200_000
SESSION_TTL = timedelta(days=7)


def _utc_now() -> datetime:
    return datetime.now(UTC)


def _now_iso() -> str:
    return _utc_now().isoformat(timespec="seconds")


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, encoded: str) -> bool:
    try:
        scheme, iterations_text, salt_hex, digest_hex = encoded.split("$", 3)
        if scheme != "pbkdf2_sha256":
            return False
        iterations = int(iterations_text)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
    except (ValueError, TypeError):
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
    return hmac.compare_digest(actual, expected)


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class BusinessStore:
    """SQLite 中的用户/会话/订单存储（仅本地单进程 MVP）。"""

    def __init__(self, db_path: str | Path) -> None:
        self.path = Path(db_path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()
        self._conn = sqlite3.connect(str(self.path), check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        with self._lock, self._conn:
            self._conn.execute("PRAGMA foreign_keys=ON")
            self._conn.execute("PRAGMA journal_mode=WAL")
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT NOT NULL UNIQUE,
                    display_name TEXT NOT NULL,
                    phone TEXT NOT NULL DEFAULT '',
                    role TEXT NOT NULL,
                    active INTEGER NOT NULL DEFAULT 1,
                    password_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS sessions (
                    token_hash TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    created_at TEXT NOT NULL,
                    expires_at TEXT NOT NULL,
                    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                )
                """
            )
            self._conn.execute(
                """
                CREATE TABLE IF NOT EXISTS orders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customer_id INTEGER NOT NULL,
                    pickup_node INTEGER NOT NULL,
                    dropoff_node INTEGER NOT NULL,
                    created_s REAL NOT NULL,
                    promised_s REAL NOT NULL,
                    status TEXT NOT NULL,
                    note TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    FOREIGN KEY(customer_id) REFERENCES users(id) ON DELETE RESTRICT
                )
                """
            )

    @staticmethod
    def _public_user(row: sqlite3.Row) -> dict[str, Any]:
        data = dict(row)
        data.pop("password_hash", None)
        data.pop("session_expires_at", None)
        data["active"] = bool(data["active"])
        return data

    @staticmethod
    def _public_order(row: sqlite3.Row) -> dict[str, Any]:
        return dict(row)

    def _user_select(self) -> str:
        return (
            "SELECT u.id, u.username, u.display_name, u.phone, u.role, u.active, "
            "u.created_at, u.updated_at, "
            "(SELECT COUNT(*) FROM orders o WHERE o.customer_id=u.id) AS order_count "
            "FROM users u"
        )

    def _order_select(self) -> str:
        return (
            "SELECT o.id, o.customer_id, o.pickup_node, o.dropoff_node, o.created_s, "
            "o.promised_s, o.status, o.note, o.created_at, o.updated_at, "
            "u.display_name AS customer_name, u.phone AS customer_phone "
            "FROM orders o JOIN users u ON u.id = o.customer_id"
        )

    def ensure_admin(self, username: str, password: str) -> None:
        with self._lock:
            count = self._conn.execute("SELECT COUNT(*) AS n FROM users").fetchone()
        if count is not None and int(count["n"]) == 0:
            self.create_user(
                username=username,
                display_name="系统管理员",
                phone="",
                role="admin",
                password=password,
                active=True,
            )

    def count_active_admins(self) -> int:
        with self._lock:
            row = self._conn.execute(
                "SELECT COUNT(*) AS n FROM users WHERE role='admin' AND active=1"
            ).fetchone()
        return int(row["n"]) if row is not None else 0

    def list_users(self, role: str | None = None) -> list[dict[str, Any]]:
        query = self._user_select()
        params: tuple[object, ...] = ()
        if role is not None:
            query += " WHERE u.role=?"
            params = (role,)
        query += " ORDER BY u.id"
        with self._lock:
            rows = self._conn.execute(query, params).fetchall()
        return [self._public_user(row) for row in rows]

    def get_user(self, user_id: int) -> dict[str, Any]:
        with self._lock:
            row = self._conn.execute(f"{self._user_select()} WHERE u.id=?", (user_id,)).fetchone()
        if row is None:
            raise KeyError(user_id)
        return self._public_user(row)

    def create_user(
        self,
        *,
        username: str,
        display_name: str,
        phone: str,
        role: str,
        password: str,
        active: bool,
    ) -> dict[str, Any]:
        if role not in ROLES:
            raise ValueError(f"未知角色: {role}")
        now = _now_iso()
        try:
            with self._lock, self._conn:
                cur = self._conn.execute(
                    "INSERT INTO users(username,display_name,phone,role,active,password_hash,"
                    "created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)",
                    (
                        username,
                        display_name,
                        phone,
                        role,
                        int(active),
                        hash_password(password),
                        now,
                        now,
                    ),
                )
                user_id = cur.lastrowid
        except sqlite3.IntegrityError as exc:
            raise ValueError(f"用户名已存在: {username}") from exc
        if user_id is None:  # pragma: no cover - sqlite 正常 INSERT 会返回
            raise RuntimeError("SQLite 未返回用户自增 id")
        return self.get_user(int(user_id))

    def update_user(
        self,
        user_id: int,
        *,
        username: str | None = None,
        display_name: str | None = None,
        phone: str | None = None,
        role: str | None = None,
        active: bool | None = None,
        password: str | None = None,
    ) -> dict[str, Any]:
        if role is not None and role not in ROLES:
            raise ValueError(f"未知角色: {role}")
        updates: list[str] = []
        params: list[object] = []
        if username is not None:
            updates.append("username=?")
            params.append(username)
        if display_name is not None:
            updates.append("display_name=?")
            params.append(display_name)
        if phone is not None:
            updates.append("phone=?")
            params.append(phone)
        if role is not None:
            updates.append("role=?")
            params.append(role)
        if active is not None:
            updates.append("active=?")
            params.append(int(active))
        if password is not None:
            updates.append("password_hash=?")
            params.append(hash_password(password))
        if not updates:
            return self.get_user(user_id)
        updates.append("updated_at=?")
        params.append(_now_iso())
        params.append(user_id)
        try:
            with self._lock, self._conn:
                cur = self._conn.execute(
                    f"UPDATE users SET {', '.join(updates)} WHERE id=?", params
                )
                if cur.rowcount == 0:
                    raise KeyError(user_id)
        except sqlite3.IntegrityError as exc:
            raise ValueError("用户名已存在") from exc
        return self.get_user(user_id)

    def delete_user(self, user_id: int) -> None:
        try:
            with self._lock, self._conn:
                cur = self._conn.execute("DELETE FROM users WHERE id=?", (user_id,))
                if cur.rowcount == 0:
                    raise KeyError(user_id)
        except sqlite3.IntegrityError as exc:
            raise ValueError("该用户存在关联订单，不能删除") from exc

    def authenticate(self, username: str, password: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT * FROM users WHERE username=? AND active=1", (username,)
            ).fetchone()
        if row is None or not verify_password(password, str(row["password_hash"])):
            return None
        return self._public_user(row)

    def create_session(self, user_id: int) -> str:
        token = secrets.token_urlsafe(32)
        now = _utc_now()
        expires = now + SESSION_TTL
        with self._lock, self._conn:
            self._conn.execute("DELETE FROM sessions WHERE expires_at <= ?", (_now_iso(),))
            self._conn.execute(
                "INSERT INTO sessions(token_hash,user_id,created_at,expires_at) VALUES(?,?,?,?)",
                (
                    _token_hash(token),
                    user_id,
                    now.isoformat(timespec="seconds"),
                    expires.isoformat(timespec="seconds"),
                ),
            )
        return token

    def user_for_session(self, token: str) -> dict[str, Any] | None:
        token_hash = _token_hash(token)
        with self._lock:
            row = self._conn.execute(
                "SELECT u.*, s.expires_at AS session_expires_at FROM sessions s "
                "JOIN users u ON u.id = s.user_id WHERE s.token_hash=?",
                (token_hash,),
            ).fetchone()
        if row is None:
            return None
        try:
            expires = datetime.fromisoformat(str(row["session_expires_at"]))
        except ValueError:
            expires = _utc_now() - timedelta(seconds=1)
        if expires <= _utc_now() or not bool(row["active"]):
            self.delete_session(token)
            return None
        return self._public_user(row)

    def delete_session(self, token: str) -> None:
        with self._lock, self._conn:
            self._conn.execute("DELETE FROM sessions WHERE token_hash=?", (_token_hash(token),))

    def list_orders(
        self, customer_id: int | None = None, status: str | None = None
    ) -> list[dict[str, Any]]:
        query = self._order_select()
        clauses: list[str] = []
        params: list[object] = []
        if customer_id is not None:
            clauses.append("o.customer_id=?")
            params.append(customer_id)
        if status is not None:
            clauses.append("o.status=?")
            params.append(status)
        if clauses:
            query += " WHERE " + " AND ".join(clauses)
        query += " ORDER BY o.id DESC"
        with self._lock:
            rows = self._conn.execute(query, params).fetchall()
        return [self._public_order(row) for row in rows]

    def get_order(self, order_id: int) -> dict[str, Any]:
        with self._lock:
            row = self._conn.execute(
                f"{self._order_select()} WHERE o.id=?", (order_id,)
            ).fetchone()
        if row is None:
            raise KeyError(order_id)
        return self._public_order(row)

    def _validate_order(
        self,
        *,
        customer_id: int,
        pickup_node: int,
        dropoff_node: int,
        created_s: float,
        promised_s: float,
        status: str,
    ) -> None:
        if status not in ORDER_STATUSES:
            raise ValueError(f"未知订单状态: {status}")
        if pickup_node < 0 or dropoff_node < 0:
            raise ValueError("取货/送达节点必须 >= 0")
        if pickup_node == dropoff_node:
            raise ValueError("取货点与送达点不能相同")
        if not (math.isfinite(created_s) and math.isfinite(promised_s)):
            raise ValueError("时间必须为有限数值")
        if created_s < 0 or promised_s < created_s:
            raise ValueError("promised_s 不能早于 created_s")
        with self._lock:
            customer = self._conn.execute(
                "SELECT role FROM users WHERE id=?", (customer_id,)
            ).fetchone()
        if customer is None:
            raise ValueError("订单客户不存在")
        if str(customer["role"]) != "customer":
            raise ValueError("订单客户必须是 customer 角色用户")

    def create_order(
        self,
        *,
        customer_id: int,
        pickup_node: int,
        dropoff_node: int,
        created_s: float,
        promised_s: float,
        status: str,
        note: str,
    ) -> dict[str, Any]:
        self._validate_order(
            customer_id=customer_id,
            pickup_node=pickup_node,
            dropoff_node=dropoff_node,
            created_s=created_s,
            promised_s=promised_s,
            status=status,
        )
        now = _now_iso()
        with self._lock, self._conn:
            cur = self._conn.execute(
                "INSERT INTO orders(customer_id,pickup_node,dropoff_node,created_s,promised_s,"
                "status,note,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)",
                (
                    customer_id,
                    pickup_node,
                    dropoff_node,
                    created_s,
                    promised_s,
                    status,
                    note,
                    now,
                    now,
                ),
            )
            order_id = cur.lastrowid
        if order_id is None:  # pragma: no cover
            raise RuntimeError("SQLite 未返回订单自增 id")
        return self.get_order(int(order_id))

    def update_order(
        self,
        order_id: int,
        *,
        customer_id: int | None = None,
        pickup_node: int | None = None,
        dropoff_node: int | None = None,
        created_s: float | None = None,
        promised_s: float | None = None,
        status: str | None = None,
        note: str | None = None,
    ) -> dict[str, Any]:
        existing = self.get_order(order_id)
        values = {
            "customer_id": existing["customer_id"] if customer_id is None else customer_id,
            "pickup_node": existing["pickup_node"] if pickup_node is None else pickup_node,
            "dropoff_node": existing["dropoff_node"] if dropoff_node is None else dropoff_node,
            "created_s": existing["created_s"] if created_s is None else created_s,
            "promised_s": existing["promised_s"] if promised_s is None else promised_s,
            "status": existing["status"] if status is None else status,
            "note": existing["note"] if note is None else note,
        }
        self._validate_order(
            customer_id=int(values["customer_id"]),
            pickup_node=int(values["pickup_node"]),
            dropoff_node=int(values["dropoff_node"]),
            created_s=float(values["created_s"]),
            promised_s=float(values["promised_s"]),
            status=str(values["status"]),
        )
        with self._lock, self._conn:
            self._conn.execute(
                "UPDATE orders SET customer_id=?, pickup_node=?, dropoff_node=?, created_s=?, "
                "promised_s=?, status=?, note=?, updated_at=? WHERE id=?",
                (
                    values["customer_id"],
                    values["pickup_node"],
                    values["dropoff_node"],
                    values["created_s"],
                    values["promised_s"],
                    values["status"],
                    values["note"],
                    _now_iso(),
                    order_id,
                ),
            )
        return self.get_order(order_id)

    def delete_order(self, order_id: int) -> None:
        with self._lock, self._conn:
            cur = self._conn.execute("DELETE FROM orders WHERE id=?", (order_id,))
            if cur.rowcount == 0:
                raise KeyError(order_id)

    def set_order_statuses(self, statuses: Mapping[int, str]) -> None:
        """批量回填订单状态（订单台账派单后使用）。"""
        if not statuses:
            return
        for status in statuses.values():
            if status not in ORDER_STATUSES:
                raise ValueError(f"未知订单状态: {status}")
        now = _now_iso()
        with self._lock, self._conn:
            for order_id, status in statuses.items():
                cur = self._conn.execute(
                    "UPDATE orders SET status=?, updated_at=? WHERE id=?",
                    (status, now, order_id),
                )
                if cur.rowcount == 0:
                    raise KeyError(order_id)

    def close(self) -> None:
        with self._lock:
            self._conn.close()
