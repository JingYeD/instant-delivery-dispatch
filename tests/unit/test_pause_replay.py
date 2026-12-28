"""FR-08 暂停/继续等价性与事件回放、SC-2 指派解释的测试。"""

from __future__ import annotations

import pytest

from dispatch.experiment.metrics import compute_metrics, deterministic_metrics, metrics_digest
from dispatch.simulation.engine import SimulationEngine
from dispatch.simulation.replay import ReplayPlayer, explanation_for_order
from dispatch.simulation.scenario import ScenarioConfig, generate_scenario


def _scenario():
    cfg = ScenarioConfig(
        seed=7,
        network_size=8,
        riders=3,
        rider_capacity=2,
        horizon_s=500.0,
        drain_s=300.0,
        dispatch_interval_s=100.0,
        snapshot_interval_s=300.0,
        base_rate_per_s=0.05,
        peak_windows=(),
        promise_window_s=600.0,
        meal_prep_mean_s=120.0,
        meal_prep_sigma_s=30.0,
        region_side=2,
    )
    return generate_scenario(cfg)


def test_pause_resume_equals_uninterrupted_run() -> None:
    scenario = _scenario()
    full = SimulationEngine(scenario, "S3", epsilon=0.1).run()
    engine = SimulationEngine(scenario, "S3", epsilon=0.1)
    assert not engine.is_finished and engine.pending_event_count > 0
    assert engine.advance(0) == 0
    processed = 0
    for chunk in (1, 17, 40, 0, 25, 80):
        processed += engine.advance(chunk)
        if engine.is_finished:
            break
    while not engine.is_finished:
        processed += engine.advance(37)
    assert processed > 0  # advance 返回处理的事件堆条数（一次派单会追加多条状态日志）
    assert engine.advance(10) == 0
    assert engine.is_finished and engine.pending_event_count == 0
    partial = engine.result()
    assert len(partial.events) == len(full.events)
    assert partial.events == full.events
    assert partial.orders == full.orders
    assert partial.total_distance_m == full.total_distance_m
    d1 = metrics_digest(deterministic_metrics(compute_metrics(partial)))
    d2 = metrics_digest(deterministic_metrics(compute_metrics(full)))
    assert d1 == d2
    with pytest.raises(ValueError):
        engine.advance(-1)


def test_replay_frames_reconstruct_final_states_and_explanations() -> None:
    scenario = _scenario()
    result = SimulationEngine(scenario, "S3", epsilon=0.1).run()
    frames = ReplayPlayer(result).frames()
    assert len(frames) == len(result.events)
    assert [f.index for f in frames] == list(range(len(frames)))
    assert [f.time for f in frames] == sorted(f.time for f in frames)
    final = frames[-1]
    for rec in result.orders:
        assert final.order_states[rec.order_id] is rec.state
    # 回放初始骑手位置来自结果元数据，不依赖场景对象
    starts = result.extra["rider_start_nodes"]
    assert isinstance(starts, tuple) and len(starts) == len(scenario.riders)
    assert final.rider_positions
    decisions = ReplayPlayer(result).frames_at_decisions()
    assert decisions and all(f.kind == "dispatch_tick" for f in decisions)
    # 任一被派送订单都有成本分解/候选数/理由
    assigned = next(r for r in result.orders if r.assigned_at is not None)
    explanation = explanation_for_order(result, assigned.order_id)
    assert explanation
    first = explanation[0]
    assert first["rider_id"] is not None
    assert first["reason"] in {"greedy", "matched"}
    assert first["breakdown"] is not None and first["candidates_considered"] > 0
    assert explanation[-1]["rider_id"] == assigned.assigned_rider
    assert isinstance(frames[0].to_dict()["order_states"], dict)
    # 不存在于仿真中的订单返回空解释，不报错
    assert explanation_for_order(result, 999999) == []
