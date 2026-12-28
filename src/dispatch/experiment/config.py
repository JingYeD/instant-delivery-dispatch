"""YAML → ExperimentSpec 加载（字段名与 dataclass 一一对应，拒绝未知字段）。"""

from __future__ import annotations

from dataclasses import fields, replace
from pathlib import Path
from typing import Any

import yaml

from dispatch.experiment.runner import ExperimentSpec
from dispatch.simulation.scenario import ScenarioConfig

_SCENARIO_FIELDS = {f.name for f in fields(ScenarioConfig)}


def _scenario_from_dict(data: dict[str, Any]) -> ScenarioConfig:
    unknown = set(data) - _SCENARIO_FIELDS
    if unknown:
        raise ValueError(f"未知的 scenario 配置字段: {sorted(unknown)}")
    values = dict(data)
    if "peak_windows" in values:
        values["peak_windows"] = tuple(
            tuple(float(x) for x in pair) for pair in values["peak_windows"]
        )
    if values.get("rider_start_nodes") is not None:
        values["rider_start_nodes"] = tuple(int(x) for x in values["rider_start_nodes"])
    for name in (
        "horizon_s",
        "drain_s",
        "dispatch_interval_s",
        "snapshot_interval_s",
        "spacing_m",
        "base_rate_per_s",
        "peak_multiplier",
        "promise_window_s",
        "meal_prep_mean_s",
        "meal_prep_sigma_s",
        "meal_prep_min_s",
        "cancel_probability",
        "cancel_delay_min_s",
        "cancel_delay_max_s",
        "travel_noise_sigma",
        "travel_noise_min",
        "travel_noise_max",
    ):
        if name in values:
            values[name] = float(values[name])
    return ScenarioConfig(**values)


def load_experiment_spec(path: str | Path) -> ExperimentSpec:
    raw = yaml.safe_load(Path(path).read_text(encoding="utf-8"))
    if not isinstance(raw, dict):
        raise ValueError("实验配置必须是 YAML mapping")
    allowed = {"name", "scenario", "strategies", "seeds", "epsilons"}
    unknown = set(raw) - allowed
    if unknown:
        raise ValueError(f"未知的实验配置字段: {sorted(unknown)}")
    scenario = _scenario_from_dict(raw.get("scenario") or {})
    return ExperimentSpec(
        name=str(raw.get("name", "experiment")),
        scenario=scenario,
        strategies=tuple(str(x) for x in raw.get("strategies", ["S0", "S1", "S2", "S3"])),
        seeds=tuple(int(x) for x in raw.get("seeds", [42, 43, 44, 45, 46])),
        epsilons=tuple(float(x) for x in raw.get("epsilons", [0.1])),
    )


def with_seed(spec: ExperimentSpec, seed: int) -> ExperimentSpec:
    return replace(spec, scenario=replace(spec.scenario, seed=seed))
