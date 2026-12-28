"""扩展功能端到端冒烟：真实地图 + 用户登录/用户管理/订单 CRUD + 历史管理。

先启动 `python -m dispatch web --port 8765`（建议用全新临时数据目录），
再运行本脚本。脚本会创建一个唯一命名的 customer 和一张订单，不修改已有订单。
"""

from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8765")
    ap.add_argument("--username", default="admin")
    ap.add_argument("--password", default="admin123")
    ap.add_argument("--screenshot", default=str(ROOT / "results" / "screenshots" / "mvp_admin_panel.png"))
    ap.add_argument("--map-screenshot", default=str(ROOT / "results" / "screenshots" / "mvp_real_map.png"))
    ap.add_argument("--batch-screenshot", default=str(ROOT / "results" / "screenshots" / "mvp_batch_panel.png"))
    ap.add_argument("--history-screenshot", default=str(ROOT / "results" / "screenshots" / "mvp_history_admin.png"))
    ap.add_argument("--json-out", default=str(ROOT / "results" / "screenshots" / "mvp_features_smoke.json"))
    args = ap.parse_args()

    suffix = time.strftime("%H%M%S") + "-" + str(int(time.time() * 1000) % 1000)
    username = f"smoke_customer_{suffix}"
    display_name = f"Smoke Customer {suffix}"
    note = f"smoke-order-{suffix}"
    errors: list[str] = []
    history_renamed = False
    history_deleted = False

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=str(EDGE), headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 1150}, device_scale_factor=1)
        page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
        page.on(
            "console",
            lambda msg: errors.append(f"console.{msg.type}: {msg.text}")
            if msg.type == "error"
            else None,
        )
        page.goto(args.url, wait_until="networkidle")
        page.wait_for_function(
            "document.getElementById('status').textContent.includes('四策略对比完成')",
            timeout=30000,
        )

        # 真实地图：Leaflet 容器、OSM 瓦片实际加载
        page.get_by_role("button", name="真实地图（OpenStreetMap）").click()
        page.wait_for_selector(".leaflet-map", timeout=10000)
        page.wait_for_selector(".leaflet-tile-loaded", timeout=15000)
        page.wait_for_timeout(2500)
        tile_count = page.locator(".leaflet-tile-loaded").count()
        page.screenshot(path=args.map_screenshot, full_page=False)
        page.get_by_role("button", name="Canvas 俯视图").click()

        # 登录 + 用户管理 + 订单 CRUD
        page.locator("#adminPanel").scroll_into_view_if_needed()
        page.fill('#adminPanel input[autocomplete="username"]', args.username)
        page.fill('#adminPanel input[type="password"]', args.password)
        page.get_by_role("button", name="登录", exact=True).click()
        page.wait_for_function(
            "document.getElementById('adminPanel').textContent.includes('当前：')",
            timeout=10000,
        )

        user_form = page.locator("#adminPanel form.admin-form")
        user_inputs = user_form.locator("input")
        user_inputs.nth(0).fill(username)
        user_inputs.nth(1).fill(display_name)
        user_inputs.nth(2).fill("13900000000")
        user_inputs.nth(3).fill("smoke-pass-123")
        user_form.locator('button[type="submit"]').click()
        page.wait_for_function(
            "(name) => document.getElementById('adminPanel').textContent.includes(name)",
            arg=username,
            timeout=10000,
        )

        page.get_by_role("button", name="订单管理", exact=True).click()
        order_form = page.locator("#adminPanel form.admin-form")
        order_form.locator("input").nth(4).fill(note)
        order_form.locator('button[type="submit"]').click()
        page.wait_for_function(
            "(text) => document.getElementById('adminPanel').textContent.includes(text)",
            arg=note,
            timeout=10000,
        )
        page.locator("#adminPanel").screenshot(path=args.screenshot)

        page.locator("#adminPanel .dispatch-bar button").click()
        page.wait_for_function(
            "document.getElementById('status').textContent.includes('已从历史记录打开')",
            timeout=15000,
        )
        dispatch_run_tag = page.locator("#runTag").inner_text()

        # 历史运行管理：管理员重命名并删除刚生成的运行
        page.wait_for_selector("#historyPanel .rename-history", timeout=10000)
        page.once("dialog", lambda dialog: dialog.accept("上班高峰复盘"))
        page.locator("#historyPanel .rename-history").first.click()
        page.wait_for_function(
            "document.getElementById('historyPanel').textContent.includes('上班高峰复盘')",
            timeout=10000,
        )
        history_renamed = True
        page.locator("#historyPanel").screenshot(path=args.history_screenshot)
        page.once("dialog", lambda dialog: dialog.accept())
        page.locator("#historyPanel .delete-history").first.click()
        page.wait_for_function(
            "!document.getElementById('historyPanel').textContent.includes('上班高峰复盘')",
            timeout=10000,
        )
        history_deleted = True

        page.get_by_role("button", name="退出登录", exact=True).click()
        page.wait_for_selector('#adminPanel input[autocomplete="username"]', timeout=10000)
        logged_out = page.locator('#adminPanel input[autocomplete="username"]').count() == 1

        page.locator("#batchPanel").scroll_into_view_if_needed()
        old_job = ""
        job_span = page.locator("#batchPanel .batch-form .batch-actions .muted")
        if job_span.count():
            old_job = job_span.inner_text()
        page.locator('#batchPanel input[placeholder="101, 102"]').fill("101, 102, 103, 104, 105")
        page.locator('#batchPanel input[placeholder="0.1, 0.2"]').fill("0.1, 0.2")
        page.locator("#batchPanel form.batch-form button[type=submit]").click()
        page.wait_for_function(
            "(old) => { const el = document.querySelector('#batchPanel .batch-form .batch-actions .muted'); return el && el.textContent.trim() !== old; }",
            arg=old_job,
            timeout=15000,
        )
        page.wait_for_function(
            "document.querySelector('#batchPanel .progress-label b')?.textContent === '完成'",
            timeout=60000,
        )
        page.wait_for_selector("#batchPanel .batch-table tbody tr", timeout=10000)
        page.wait_for_timeout(400)
        batch_rows = page.locator("#batchPanel .batch-table tbody tr").count()
        page.locator("#batchPanel").screenshot(path=args.batch_screenshot)

        browser.close()

    report = {
        "url": args.url,
        "created_user": username,
        "created_order_note": note,
        "tile_count": tile_count,
        "dispatch_run_tag": dispatch_run_tag,
        "logged_out": logged_out,
        "batch_table_rows": batch_rows,
        "history_renamed": history_renamed,
        "history_deleted": history_deleted,
        "screenshot": args.screenshot,
        "map_screenshot": args.map_screenshot,
        "batch_screenshot": args.batch_screenshot,
        "history_screenshot": args.history_screenshot,
        "js_errors": errors,
        "passed": (
            tile_count > 0
            and bool(dispatch_run_tag)
            and logged_out
            and history_renamed
            and history_deleted
            and batch_rows > 0
            and not errors
        ),
    }
    Path(args.json_out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.json_out).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if not report["passed"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
