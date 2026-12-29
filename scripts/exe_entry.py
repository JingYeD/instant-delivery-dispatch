"""PyInstaller 入口：启动本地 Web 调度台并打开浏览器。

打包后运行 `dispatch-web.exe` 即可启动 FastAPI + Vue 调度台；原有
`start.ps1`、`python -m dispatch web` 与 Docker 方式保持不变。
"""

from __future__ import annotations

import argparse
import os
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path


def _resource_root() -> Path:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return Path(sys._MEIPASS)
    return Path(__file__).resolve().parents[1]


def _default_data_dir() -> Path:
    if getattr(sys, "frozen", False):
        return Path(sys.executable).resolve().parent / "results" / "web_state"
    return _resource_root() / "results" / "web_state"


def _prepare_environment(config: str) -> None:
    root = _resource_root()
    if config:
        os.environ["DISPATCH_WEB_CONFIG"] = str(Path(config).resolve())
    else:
        bundled = root / "configs" / "experiment-smoke.yaml"
        os.environ.setdefault("DISPATCH_WEB_CONFIG", str(bundled))

    if not os.environ.get("DISPATCH_WEB_DATA_DIR"):
        candidates = [_default_data_dir()]
        if os.name == "nt":
            local_app_data = os.environ.get("LOCALAPPDATA")
            if local_app_data:
                candidates.append(Path(local_app_data) / "dispatch" / "results" / "web_state")
        else:
            candidates.append(Path.home() / ".local" / "share" / "dispatch" / "results" / "web_state")
        for candidate in candidates:
            try:
                candidate.mkdir(parents=True, exist_ok=True)
                probe = candidate / ".write-test"
                probe.write_text("ok", encoding="utf-8")
                probe.unlink()
                os.environ["DISPATCH_WEB_DATA_DIR"] = str(candidate)
                break
            except OSError:
                continue


def _open_browser_when_ready(url: str) -> None:
    health_url = url + "/api/health"
    deadline = time.time() + 30
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(health_url, timeout=1) as response:
                if response.status == 200:
                    webbrowser.open(url)
                    return
        except OSError:
            time.sleep(0.25)
    webbrowser.open(url)


def main() -> int:
    parser = argparse.ArgumentParser(description="启动同城即时配送智能派单系统 Web 调度台")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--config", default="", help="可选的实验配置文件")
    parser.add_argument("--no-browser", action="store_true", help="只启动服务，不自动打开浏览器")
    args = parser.parse_args()

    _prepare_environment(args.config)

    import uvicorn

    from dispatch.web.app import create_app

    app = create_app()
    url = f"http://{args.host}:{args.port}"
    print(f"同城即时配送智能派单系统：{url}", flush=True)
    if not args.no_browser:
        thread = threading.Thread(target=_open_browser_when_ready, args=(url,), daemon=True)
        thread.start()
    uvicorn.run(
        app,
        host=args.host,
        port=args.port,
        log_level="info",
        loop="asyncio",
        http="h11",
        ws="none",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
