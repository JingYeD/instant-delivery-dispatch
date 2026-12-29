"""PyInstaller 桌面窗口入口：在原生应用窗口中打开调度台。

与 `exe_entry.py` 的浏览器模式不同，这里使用 pywebview/WebView2 创建
独立窗口；后端仍然是同一个 FastAPI + Vue 调度台。
"""

from __future__ import annotations

import argparse
import os
import sys
import threading
import time
import urllib.request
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
        os.environ.setdefault("DISPATCH_WEB_CONFIG", str(root / "configs" / "experiment-smoke.yaml"))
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


def _choose_port(host: str, preferred: int) -> int:
    import socket

    for port in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, port))
            except OSError:
                continue
            return port
    raise RuntimeError(f"no free port near {preferred}")


def _wait_for_health(url: str, timeout: float = 30.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url + "/api/health", timeout=1) as response:
                if response.status == 200:
                    return True
        except OSError:
            time.sleep(0.25)
    return False


def _write_error_log(exc: BaseException) -> None:
    try:
        log_dir = Path(sys.executable).resolve().parent if getattr(sys, "frozen", False) else _resource_root()
        (log_dir / "dispatch-desktop-error.log").write_text(
            f"{type(exc).__name__}: {exc}\n", encoding="utf-8"
        )
    except OSError:
        pass


def main() -> int:
    parser = argparse.ArgumentParser(description="以桌面应用窗口启动同城即时配送智能派单系统")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--config", default="", help="可选的实验配置文件")
    args = parser.parse_args()

    _prepare_environment(args.config)
    try:
        os.environ.setdefault("PYTHONNET_RUNTIME", "coreclr")
        runtime_config = _resource_root() / "configs" / "desktop-runtimeconfig.json"
        os.environ.setdefault("PYTHONNET_CORECLR_RUNTIME_CONFIG", str(runtime_config))

        import clr
        import uvicorn

        clr.AddReference("Microsoft.Win32.SystemEvents")
        import webview

        from dispatch.web.app import create_app

        port = _choose_port(args.host, args.port)
        url = f"http://{args.host}:{port}"
        app = create_app()
        config = uvicorn.Config(
            app,
            host=args.host,
            port=port,
            log_level="warning",
            loop="asyncio",
            http="h11",
            ws="none",
        )
        server = uvicorn.Server(config)
        server_thread = threading.Thread(target=server.run, daemon=True)
        server_thread.start()
        if not _wait_for_health(url):
            raise RuntimeError("local web service did not become ready")
        webview.create_window(
            "同城即时配送智能派单系统 V1.0",
            url,
            width=1440,
            height=960,
            min_size=(1024, 720),
            resizable=True,
            text_select=True,
        )
        webview.start()
        server.should_exit = True
        server_thread.join(timeout=5)
        return 0
    except BaseException as exc:
        if isinstance(exc, (KeyboardInterrupt, SystemExit)):
            raise
        _write_error_log(exc)
        raise


if __name__ == "__main__":
    raise SystemExit(main())
