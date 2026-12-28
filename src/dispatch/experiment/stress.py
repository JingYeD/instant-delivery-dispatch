"""200×200 等大规模压测的批量决策记录（SC-4 / E3）。

只做单批冷/热决策与内存统计，不替代完整日仿真；距离表内存与耗时随路网规模
增长，完整日 200×200 仍需后续缓存淘汰/分片设计。
"""

from __future__ import annotations

import time
import tracemalloc
from dataclasses import dataclass, replace
from pathlib import Path

from dispatch.dispatch.strategies import DEFAULT_REGISTRY
from dispatch.experiment.benchmark import build_benchmark_context, build_benchmark_scenario
from dispatch.experiment.config import load_experiment_spec
from dispatch.experiment.metrics import compute_metrics
from dispatch.experiment.pruning import run_pruning_benchmark
from dispatch.simulation.engine import run_simulation
from dispatch.simulation.scenario import generate_scenario


@dataclass(frozen=True, slots=True)
class StressResult:
    network_size: int
    orders: int
    riders: int
    strategy: str
    network_build_seconds: float
    cold_seconds: float
    warm_seconds: float
    tables_cold: int
    tables_warm: int
    cache_hits: int
    cache_misses: int
    peak_memory_mb: float
    pruning: dict[str, object] | None = None

    def to_dict(self) -> dict[str, object]:
        return {
            "network_size": self.network_size,
            "orders": self.orders,
            "riders": self.riders,
            "strategy": self.strategy,
            "network_build_seconds": self.network_build_seconds,
            "cold_seconds": self.cold_seconds,
            "warm_seconds": self.warm_seconds,
            "tables_cold": self.tables_cold,
            "tables_warm": self.tables_warm,
            "cache_hits": self.cache_hits,
            "cache_misses": self.cache_misses,
            "peak_memory_mb": self.peak_memory_mb,
            "pruning": self.pruning,
        }


def run_batch_stress(
    *,
    strategy_name: str = "S3",
    network_size: int = 200,
    orders: int = 16,
    riders: int = 60,
    seed: int = 2026,
    epsilon: float = 0.1,
    include_pruning: bool = True,
    pruning_riders: int = 20,
    pruning_orders: int = 8,
    pruning_active_per_rider: int = 2,
    max_candidates_per_rider: int = 8,
    table_cache_size: int = 0,
) -> StressResult:
    """在指定路网规模上测一批待派订单的冷/热决策耗时、距离表数与峰值内存。"""
    started = time.perf_counter()
    scenario, _ = build_benchmark_scenario(
        seed=seed,
        n_orders=orders,
        n_riders=riders,
        network_size=network_size,
        capacity=3,
        table_cache_size=table_cache_size,
    )
    network_build_seconds = time.perf_counter() - started
    strategy = DEFAULT_REGISTRY.create(strategy_name)
    context = build_benchmark_context(scenario, strategy, epsilon)
    network = scenario.network

    tracemalloc.start()
    network.clear_cache()
    started = time.perf_counter()
    decision = strategy.decide(context)
    cold_seconds = time.perf_counter() - started
    tables_cold = network.distance_table_count
    started = time.perf_counter()
    strategy.decide(context)
    warm_seconds = time.perf_counter() - started
    tables_warm = network.distance_table_count
    _current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    if len(decision.decisions) != orders:  # pragma: no cover - strategy invariant
        raise AssertionError("压测决策数不符")
    stats = network.cache_stats()

    pruning = None
    if include_pruning:
        pruning = run_pruning_benchmark(
            strategy_name,
            seed=seed,
            network_size=network_size,
            n_riders=pruning_riders,
            pending_orders=pruning_orders,
            active_per_rider=pruning_active_per_rider,
            max_candidates_per_rider=max_candidates_per_rider,
            epsilon=epsilon,
        ).to_dict()

    return StressResult(
        network_size=network_size,
        orders=orders,
        riders=riders,
        strategy=strategy_name,
        network_build_seconds=network_build_seconds,
        cold_seconds=cold_seconds,
        warm_seconds=warm_seconds,
        tables_cold=tables_cold,
        tables_warm=tables_warm,
        cache_hits=stats.hits,
        cache_misses=stats.misses,
        peak_memory_mb=peak / (1024 * 1024),
        pruning=pruning,
    )


@dataclass(frozen=True, slots=True)
class DayStressResult:
    strategy: str
    seed: int
    epsilon: float
    network_size: int
    riders: int
    table_cache_size: int
    horizon_s: float
    wall_seconds: float
    peak_memory_mb: float
    distance_tables: int
    table_evictions: int
    cache_hit_rate: float | None
    k1_on_time_rate: float | None
    k2_p95_delivery_s: float | None
    total_orders: int

    def to_dict(self) -> dict[str, object]:
        return {
            "strategy": self.strategy,
            "seed": self.seed,
            "epsilon": self.epsilon,
            "network_size": self.network_size,
            "riders": self.riders,
            "table_cache_size": self.table_cache_size,
            "horizon_s": self.horizon_s,
            "wall_seconds": self.wall_seconds,
            "peak_memory_mb": self.peak_memory_mb,
            "distance_tables": self.distance_tables,
            "table_evictions": self.table_evictions,
            "cache_hit_rate": self.cache_hit_rate,
            "k1_on_time_rate": self.k1_on_time_rate,
            "k2_p95_delivery_s": self.k2_p95_delivery_s,
            "total_orders": self.total_orders,
        }


def run_day_stress(
    config_path: str | Path,
    *,
    strategy_name: str | None = None,
    seed: int | None = None,
    epsilon: float | None = None,
    measure_memory: bool = True,
) -> DayStressResult:
    """按实验配置跑一个完整日场景，记录墙钟、距离表缓存与峰值内存。

    注意：tracemalloc 对 200×200 完整日有明显拖慢；只测耗时/表数量时可设
    `measure_memory=False`（此时 `peak_memory_mb` 为 0）。
    """
    spec = load_experiment_spec(config_path)
    strategy = strategy_name or spec.strategies[0]
    seed_value = spec.seeds[0] if seed is None else seed
    eps_value = spec.epsilons[0] if epsilon is None else epsilon
    scenario = generate_scenario(replace(spec.scenario, seed=seed_value))
    if measure_memory:
        tracemalloc.start()
    started = time.perf_counter()
    result = run_simulation(scenario, strategy, epsilon=eps_value)
    wall_seconds = time.perf_counter() - started
    peak = 0.0
    if measure_memory:
        _current, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
    metrics = compute_metrics(result)
    hit_rate = metrics.get("cache_hit_rate")
    k1 = metrics.get("K1_on_time_rate")
    k2 = metrics.get("K2_p95_delivery_s")
    return DayStressResult(
        strategy=result.strategy,
        seed=seed_value,
        epsilon=eps_value,
        network_size=scenario.config.network_size,
        riders=len(scenario.riders),
        table_cache_size=scenario.config.table_cache_size,
        horizon_s=scenario.config.horizon_s,
        wall_seconds=wall_seconds,
        peak_memory_mb=peak / (1024 * 1024),
        distance_tables=scenario.network.distance_table_count,
        table_evictions=scenario.network.table_evictions,
        cache_hit_rate=float(hit_rate) if isinstance(hit_rate, (int, float)) else None,
        k1_on_time_rate=float(k1) if isinstance(k1, (int, float)) else None,
        k2_p95_delivery_s=float(k2) if isinstance(k2, (int, float)) else None,
        total_orders=len(result.orders),
    )
