"""200×200 完整日压测记录：墙钟、距离表 LRU、峰值内存与基础结果。

用法：
    python scripts/run_stress_200_day.py \
        --config configs/experiment-stress-200.yaml \
        --out results/benchmarks/stress-200x200-day.json
"""

from __future__ import annotations

import argparse
import ctypes
import json
import os
import sys
from pathlib import Path

from dispatch.experiment.stress import run_day_stress

ROOT = Path(__file__).resolve().parents[1]


def _process_memory_mb() -> tuple[float | None, float | None]:
    """返回当前进程的（当前工作集，峰值工作集），单位 MB。

    Windows 使用 GetProcessMemoryInfo，POSIX 使用 /proc 与 getrusage；
    不启用 tracemalloc，避免完整日压测被明显拖慢。
    """
    if sys.platform == "win32":
        class _ProcessMemoryCounters(ctypes.Structure):
            _fields_ = [
                ("cb", ctypes.c_ulong),
                ("PageFaultCount", ctypes.c_ulong),
                ("PeakWorkingSetSize", ctypes.c_size_t),
                ("WorkingSetSize", ctypes.c_size_t),
                ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPagedPoolUsage", ctypes.c_size_t),
                ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                ("PagefileUsage", ctypes.c_size_t),
                ("PeakPagefileUsage", ctypes.c_size_t),
            ]

        counters = _ProcessMemoryCounters()
        counters.cb = ctypes.sizeof(counters)
        kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
        psapi = ctypes.WinDLL("psapi", use_last_error=True)
        kernel32.GetCurrentProcess.restype = ctypes.c_void_p
        psapi.GetProcessMemoryInfo.argtypes = [
            ctypes.c_void_p,
            ctypes.c_void_p,
            ctypes.c_ulong,
        ]
        psapi.GetProcessMemoryInfo.restype = ctypes.c_int
        handle = kernel32.GetCurrentProcess()
        if not psapi.GetProcessMemoryInfo(handle, ctypes.byref(counters), counters.cb):
            return None, None
        mb = 1024.0 * 1024.0
        return counters.WorkingSetSize / mb, counters.PeakWorkingSetSize / mb

    current: float | None = None
    try:
        fields = Path("/proc/self/statm").read_text(encoding="ascii").split()
        current = int(fields[1]) * os.sysconf("SC_PAGE_SIZE") / (1024.0 * 1024.0)
    except (OSError, ValueError, IndexError):
        pass
    peak: float | None = None
    try:
        import resource

        rss = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
        peak = rss / (1024.0 * 1024.0) if sys.platform == "darwin" else rss / 1024.0
    except (ImportError, OSError, AttributeError):
        pass
    return current, peak


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(ROOT / "configs" / "experiment-stress-200.yaml"))
    ap.add_argument("--strategy", default="")
    ap.add_argument("--seed", type=int, default=None)
    ap.add_argument("--epsilon", type=float, default=None)
    ap.add_argument(
        "--no-memory", action="store_true", help="不启用 tracemalloc（200×200 完整日更快）"
    )
    ap.add_argument(
        "--measure-rss",
        action="store_true",
        help="用进程峰值工作集（RSS）测量完整日内存，并自动关闭 tracemalloc",
    )
    ap.add_argument(
        "--out",
        default=str(ROOT / "results" / "benchmarks" / "stress-200x200-day.json"),
    )
    args = ap.parse_args()

    measure_tracemalloc = not args.no_memory and not args.measure_rss
    baseline_rss: float | None = None
    peak_rss: float | None = None
    if args.measure_rss:
        baseline_rss, _ = _process_memory_mb()
    result = run_day_stress(
        args.config,
        strategy_name=args.strategy or None,
        seed=args.seed,
        epsilon=args.epsilon,
        measure_memory=measure_tracemalloc,
    )
    if args.measure_rss:
        _current, peak_rss = _process_memory_mb()
    payload = result.to_dict()
    payload["memory_measurement"] = (
        "rss" if args.measure_rss else ("tracemalloc" if measure_tracemalloc else "none")
    )
    if args.measure_rss:
        payload["baseline_rss_mb"] = baseline_rss
        payload["peak_rss_mb"] = peak_rss
        if baseline_rss is not None and peak_rss is not None:
            payload["peak_rss_delta_mb"] = peak_rss - baseline_rss
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    rss_text = f" rss_peak={peak_rss:.1f}MB" if peak_rss is not None else ""
    print(
        f"{result.network_size}x{result.network_size} {result.strategy} seed={result.seed}: "
        f"wall={result.wall_seconds:.1f}s tables={result.distance_tables} "
        f"evict={result.table_evictions} peak_mem={result.peak_memory_mb:.1f}MB{rss_text} "
        f"K1={result.k1_on_time_rate}"
    )
    print(f"stress-day JSON: {out}")


if __name__ == "__main__":
    main()
