"""校准后的成本策略变体（D-010 候选，需独立验证种子通过后才可写进结论）。

探索（seed=1001/1002）发现原增强策略给等餐/SLA 权重不当导致空驶显著增大；
候选校准：w_mileage=0.30, w_slack=0.30, w_waiting=0.00, w_sla=0.40（enhanced）。
保留 S0/S1 的原基础策略作为对照，新增 S2c（贪心）与 S3c（批量匹配）。
"""

from __future__ import annotations

from dispatch.contracts import CostPolicy
from dispatch.dispatch.strategies import (
    BatchMatchingStrategy,
    GreedyStrategy,
    StrategyRegistry,
)

CALIBRATED_POLICY = CostPolicy(
    w_mileage=0.30,
    w_slack=0.30,
    w_waiting=0.00,
    w_sla=0.40,
    use_prediction=True,
    use_sla=True,
)
CALIBRATED_NAMES: tuple[str, ...] = ("S0", "S1", "S2c", "S3c")


def calibrated_registry() -> StrategyRegistry:
    registry = StrategyRegistry()
    registry.register("S0", lambda: GreedyStrategy("S0", CostPolicy.basic()))
    registry.register("S1", lambda: BatchMatchingStrategy("S1", CostPolicy.basic()))
    registry.register("S2c", lambda: GreedyStrategy("S2c", CALIBRATED_POLICY))
    registry.register("S3c", lambda: BatchMatchingStrategy("S3c", CALIBRATED_POLICY))
    return registry
