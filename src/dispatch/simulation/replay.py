"""由事件日志重建回放帧与订单解释（FR-08 回放 / SC-2）。"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import asdict, dataclass

from dispatch.domain.models import OrderState
from dispatch.simulation.result import SimulationResult


@dataclass(frozen=True, slots=True)
class ReplayFrame:
    index: int
    time: float
    kind: str
    order_id: int | None
    rider_id: int | None
    order_states: Mapping[int, OrderState]
    rider_positions: Mapping[int, int]
    rider_targets: Mapping[int, int | None]

    def to_dict(self) -> dict[str, object]:
        return {
            "index": self.index,
            "time": self.time,
            "kind": self.kind,
            "order_id": self.order_id,
            "rider_id": self.rider_id,
            "order_states": {str(k): v.value for k, v in self.order_states.items()},
            "rider_positions": dict(self.rider_positions),
            "rider_targets": dict(self.rider_targets),
        }


class ReplayPlayer:
    """从最终结果的事件日志顺序重放；不重新运行仿真。"""

    def __init__(self, result: SimulationResult) -> None:
        self.result = result
        raw_starts = result.extra.get("rider_start_nodes", ())
        self._rider_starts: dict[int, int] = {}
        if isinstance(raw_starts, tuple):
            for i, node in enumerate(raw_starts):
                if isinstance(node, int):
                    self._rider_starts[i] = node

    def frames(self) -> tuple[ReplayFrame, ...]:
        states: dict[int, OrderState] = {}
        positions: dict[int, int] = dict(self._rider_starts)
        targets: dict[int, int | None] = {rid: None for rid in self._rider_starts}
        out: list[ReplayFrame] = []
        for index, event in enumerate(self.result.events):
            payload = event.data()
            if event.kind == "order_arrived" and event.order_id is not None:
                states[event.order_id] = OrderState.PENDING
            elif (
                event.kind.startswith("order_")
                and event.kind != "order_arrived"
                and event.order_id is not None
                and "to" in payload
            ):
                states[event.order_id] = OrderState(str(payload["to"]))
            if event.kind == "travel_started" and event.rider_id is not None:
                target = payload.get("target")
                targets[event.rider_id] = int(target) if isinstance(target, int) else None
            elif event.kind == "rider_arrived" and event.rider_id is not None:
                node = payload.get("node")
                if isinstance(node, int):
                    positions[event.rider_id] = node
            elif event.kind == "rider_idle" and event.rider_id is not None:
                targets[event.rider_id] = None
            out.append(
                ReplayFrame(
                    index=index,
                    time=event.time,
                    kind=event.kind,
                    order_id=event.order_id,
                    rider_id=event.rider_id,
                    order_states=dict(states),
                    rider_positions=dict(positions),
                    rider_targets=dict(targets),
                )
            )
        return tuple(out)

    def frames_at_decisions(self) -> tuple[ReplayFrame, ...]:
        """只保留派单 tick 后的帧，适合界面按派单周期回放。"""
        return tuple(frame for frame in self.frames() if frame.kind == "dispatch_tick")


def explanation_for_order(result: SimulationResult, order_id: int) -> list[dict[str, object]]:
    """某订单在每次派单决策中的候选评分/成本分解/结果（可回答为何这样派）。"""
    out: list[dict[str, object]] = []
    for dispatch_record in result.dispatch_records:
        for assignment in dispatch_record.decision.decisions:
            if assignment.order_id != order_id:
                continue
            breakdown = asdict(assignment.breakdown) if assignment.breakdown is not None else None
            out.append(
                {
                    "time": dispatch_record.time,
                    "strategy": dispatch_record.strategy,
                    "rider_id": assignment.rider_id,
                    "pickup_index": assignment.pickup_index,
                    "dropoff_index": assignment.dropoff_index,
                    "reason": assignment.reason,
                    "score": assignment.score,
                    "breakdown": breakdown,
                    "candidates_considered": assignment.candidates_considered,
                }
            )
    return out
