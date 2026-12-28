"""MVP 端到端浏览器冒烟（Playwright + 本机 Edge headless）。

验证：自动四策略对比 → 指标卡/对比表 → 回放 → 点击订单看理由 → 导出文件
→ 刷新后历史仍在 → 打开历史结果 → 切换 S1 单独运行，全程 JS 错误 0。
先启动 `python -m dispatch web --port 8765`，再运行本脚本（建议用全新临时数据目录以核对条数）。
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8765")
    ap.add_argument("--screenshot", default=str(ROOT / "results" / "screenshots" / "mvp_dashboard.png"))
    ap.add_argument("--json-out", default=str(ROOT / "results" / "screenshots" / "mvp_browser_smoke.json"))
    args = ap.parse_args()
    errors: list[str] = []
    export_info: dict[str, object] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=str(EDGE), headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 1150}, device_scale_factor=1)
        page.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
        page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
        page.goto(args.url, wait_until="networkidle")
        page.wait_for_function("document.getElementById('status').textContent.includes('四策略对比完成')", timeout=30000)
        page.wait_for_function("document.querySelectorAll('#compareBody tr').length === 4", timeout=5000)
        page.wait_for_function("document.querySelectorAll('.history-item').length >= 4", timeout=5000)
        auto_status = page.locator("#status").inner_text()
        strategy_buttons = page.locator(".strategy-option").count()
        cards = page.locator("#cards .card").all_inner_texts()
        compare_before = page.locator("#compareBody tr").all_inner_texts()
        history_before = page.locator(".history-item").count()
        runs_before = page.request.get(f"{args.url}/api/runs").json()
        assert len(runs_before) == 4
        page.wait_for_function("Number(document.getElementById('frameSlider').max) > 10", timeout=15000)
        page.wait_for_selector("#explainOut .attempt", timeout=10000)
        max_frame = int(page.locator("#frameSlider").get_attribute("max") or "0")
        run_tag = page.locator("#runTag").inner_text()
        old_run_id = run_tag.split(" ")[0]
        page.screenshot(path=args.screenshot, full_page=True)
        page.fill("#frameSlider", str(max_frame // 2))
        page.dispatch_event("#frameSlider", "input")
        frame_label = page.locator("#frameLabel").inner_text()
        frame_time = page.locator("#frameTime").inner_text()
        frame_info = page.locator("#frameInfo").inner_text()
        replay = page.request.get(f"{args.url}/api/runs/{old_run_id}/replay").json()
        chosen = None
        for o in replay["orders"]:
            ex = page.request.get(f"{args.url}/api/runs/{old_run_id}/explanations/{o['order_id']}").json()
            if ex.get("attempts"):
                chosen = o["order_id"]
                break
        assert chosen is not None
        page.click(f'.order-btn[data-order="{chosen}"]')
        page.wait_for_function("document.getElementById('selectedOrderTitle').textContent.includes('订单 #%d')" % chosen, timeout=5000)
        page.wait_for_selector("#explainOut .attempt", timeout=10000)
        explanation_first = page.locator("#explainOut .attempt").first.inner_text()[:300]
        detail = page.request.get(f"{args.url}/api/runs/{old_run_id}").json()

        # 下载类按钮：实际点击并读下载内容
        with page.expect_download() as dl_info:
            page.click("#exportCsvBtn")
        dl = dl_info.value
        csv_text = Path(dl.path()).read_text(encoding="utf-8-sig")
        export_info["icsv"] = {"name": dl.suggested_filename, "has_k1": "K1_on_time_rate" in csv_text}

        with page.expect_download() as dl_info:
            page.click("#exportReplayBtn")
        dl = dl_info.value
        rj = json.loads(Path(dl.path()).read_text(encoding="utf-8"))
        export_info["replay"] = {"name": dl.suggested_filename, "frames": len(rj["frames"]), "expected": detail["event_count"]}

        with page.expect_download() as dl_info:
            page.click("#exportExplainBtn")
        dl = dl_info.value
        ej = json.loads(Path(dl.path()).read_text(encoding="utf-8"))
        export_info["explain"] = {"name": dl.suggested_filename, "attempts": len(ej["attempts"]), "order": ej["order_id"]}

        with page.expect_download() as dl_info:
            page.click("#exportCompareBtn")
        dl = dl_info.value
        cmp_text = Path(dl.path()).read_text(encoding="utf-8-sig")
        export_info["compare"] = {"name": dl.suggested_filename, "rows": cmp_text.count("\n") + 1, "has_s3": "S3" in cmp_text}

        # 刷新页面：自动再跑 4 个新 run；旧历史应仍存在
        page.reload(wait_until="networkidle")
        page.wait_for_function("document.getElementById('status').textContent.includes('四策略对比完成')", timeout=30000)
        page.wait_for_function("document.querySelectorAll('.history-item').length >= 8", timeout=10000)
        runs_after = page.request.get(f"{args.url}/api/runs").json()
        after_ids = [r["run_id"] for r in runs_after]
        ids_persisted = all(r["run_id"] in after_ids for r in runs_before) and len(after_ids) >= 8
        history_after = page.locator(".history-item").count()
        page.click(f'.open-history[data-run="{old_run_id}"]')
        page.wait_for_function(
            "document.getElementById('runTag').textContent.startsWith('%s')" % old_run_id, timeout=10000
        )
        page.wait_for_function(
            "document.getElementById('status').textContent.includes('已从历史记录打开')", timeout=10000
        )
        page.wait_for_selector("#explainOut .attempt", timeout=10000)
        status_old = page.locator("#status").inner_text()
        page.click('.strategy-option[data-strategy="S1"]')
        page.click("#runBtn")
        page.wait_for_function(
            "document.getElementById('runTag').textContent.includes('S1') && !document.getElementById('runBtn').disabled",
            timeout=25000,
        )
        run_tag_s1 = page.locator("#runTag").inner_text()
        status_s1 = page.locator("#status").inner_text()
        verdict_s1 = page.locator("#verdict").inner_text()
        compare_after = page.locator("#compareBody tr").count()
        browser.close()

    export_ok = (
        export_info.get("icsv", {}).get("has_k1") is True
        and export_info.get("replay", {}).get("frames") == detail["event_count"]
        and export_info.get("explain", {}).get("attempts", 0) >= 1
        and export_info.get("compare", {}).get("rows", 0) == 5
        and export_info.get("compare", {}).get("has_s3") is True
    )
    report = {
        "url": args.url,
        "auto_status": auto_status,
        "strategy_buttons": strategy_buttons,
        "cards": cards,
        "compare_rows_before": len(compare_before),
        "compare_preview": compare_before[:2],
        "run_tag": run_tag,
        "frames_max": max_frame,
        "frame_slider_mid": frame_label,
        "frame_time": frame_time,
        "frame_info": frame_info,
        "order_clicked": chosen,
        "explanation_preview": explanation_first,
        "export_info": export_info,
        "export_ok": export_ok,
        "history_items_before": history_before,
        "history_items_after_reload": history_after,
        "ids_persisted_after_reload": ids_persisted,
        "status_after_open_history": status_old,
        "run_tag_after_select_s1": run_tag_s1,
        "status_after_select_s1": status_s1,
        "verdict_after_select_s1": verdict_s1,
        "compare_rows_after": compare_after,
        "screenshot": args.screenshot,
        "js_errors": errors,
        "passed": not errors and strategy_buttons == 4 and len(cards) == 4 and len(compare_before) == 4
        and export_ok and ids_persisted and "S1" in run_tag_s1 and max_frame > 10 and bool(explanation_first),
    }
    Path(args.json_out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.json_out).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k not in {"cards", "compare_preview", "explanation_preview"}}, ensure_ascii=False, indent=2))
    if not report["passed"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
