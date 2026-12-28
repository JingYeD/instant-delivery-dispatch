"""派单接口数据契约（W1 候选冻结稿，见 docs/03-设计/接口数据契约-v0.1.md）。"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from enum import StrEnum
from types import MappingProxyType

from dispatch.domain.models import Order, RiderView, Stop
from dispatch.domain.network import CongestionSnapshot, RoadNetwork


class InfoLevel(StrEnum):
    BASIC = "basic"  # S0/S1：不使用出餐预测与 SLA
    ENHANCED = "enhanced"  # S2/S3：基础 + 预测 + SLA


@dataclass(frozen=True, slots=True)
class DecisionContext:
    """策略可见世界的完整快照。GroundTruth 字段绝不在这里出现。"""

    now: float
    network: RoadNetwork
    snapshot: CongestionSnapshot
    info_level: InfoLevel
    orders: tuple[Order, ...]  # 本批待派订单
    order_index: Mapping[int, Order]  # 所有已到达可见订单（含在途），供成本评估
    riders: tuple[RiderView, ...]
    predicted_ready_at: Mapping[int, float] = field(default_factory=dict)
    sla_enabled: bool = False

    def __post_init__(self) -> None:
        if self.info_level is InfoLevel.BASIC:
            if self.predicted_ready_at:
                raise ValueError("basic 决策上下文不得包含出餐预测")
            if self.sla_enabled:
                raise ValueError("basic 决策上下文 sla_enabled 必须为 False")
        object.__setattr__(self, "order_index", MappingProxyType(dict(self.order_index)))
        object.__setattr__(
            self, "predicted_ready_at", MappingProxyType(dict(self.predicted_ready_at))
        )
        ids = [o.order_id for o in self.orders]
        if len(ids) != len(set(ids)):
            raise ValueError("orders 中订单号重复")
        for order in self.orders:
            if order.order_id not in self.order_index:
                raise ValueError("order_index 缺少本批待派订单")
        if len({r.rider_id for r in self.riders}) != len(self.riders):
            raise ValueError("riders 中骑手号重复")


@dataclass(frozen=True, slots=True)
class PruningConfig:
    """候选剪枝配置（仅压测/性能实验显式开启；消融必须关闭，见 AC-10-2）。

    实现口径：对每个“订单 × 骑手”候选集，按增量路线里程近似排序，只对前
    `max_candidates_per_rider` 个插入位置做完整时间表评估；是否造成决策损失由
    E3 遗憾率报告。
    """

    enabled: bool = False
    max_candidates_per_rider: int = 8

    def __post_init__(self) -> None:
        if self.max_candidates_per_rider < 1:
            raise ValueError("max_candidates_per_rider 必须 >=1")


@dataclass(frozen=True, slots=True)
class CostPolicy:
    """成本权重与信息开关。默认值见算法设计 D-004，属于暂定口径。"""

    w_mileage: float = 0.4
    w_slack: float = 0.4
    w_waiting: float = 0.2
    w_sla: float = 0.2
    virtual_cost: float = 0.80
    use_prediction: bool = False
    use_sla: bool = False
    #: 是否允许引擎在派单周期内重派“已派未取”订单（K6 统计被改派次数）。
    reassignment: bool = False
    #: 候选剪枝（默认关闭；仅压测/性能实验显式打开）。
    pruning: PruningConfig = field(default_factory=PruningConfig)

    def __post_init__(self) -> None:
        weights = (self.w_mileage, self.w_slack, self.w_waiting, self.w_sla)
        if any(w < 0 for w in weights):
            raise ValueError("成本权重不能为负")
        if self.w_mileage + self.w_slack + self.w_waiting <= 0:
            raise ValueError("基础三项权重和必须为正")
        if not (0.0 <= self.virtual_cost <= 1.0):
            raise ValueError("virtual_cost 必须在 [0,1]")
        if self.use_sla and self.w_sla == 0:
            raise ValueError("启用 SLA 时 w_sla 必须 >0")
        if self.use_sla and not self.use_prediction:
            raise ValueError("SLA 信息条件包含出餐预测；use_sla 必须同时 use_prediction")

    @property
    def weight_total(self) -> float:
        return (
            self.w_mileage + self.w_slack + self.w_waiting + (self.w_sla if self.use_sla else 0.0)
        )

    @classmethod
    def basic(cls) -> CostPolicy:
        return cls(use_prediction=False, use_sla=False)

    @classmethod
    def enhanced(cls) -> CostPolicy:
        """校准后的增强策略成本口径（D-010，2026-12-28 在独立验证种子上通过）。

        探索（seed=1001/1002）发现旧权重 w_waiting=0.2 会为省等餐选择更远骑手，
        导致空驶翻倍、准时率下降；改为里程/松弛 .30/.30、等餐 0、SLA .40。
        """
        return cls(
            w_mileage=0.30,
            w_slack=0.30,
            w_waiting=0.00,
            w_sla=0.40,
            use_prediction=True,
            use_sla=True,
        )

    @classmethod
    def legacy_enhanced(cls) -> CostPolicy:
        """v0.1 初始暂定权重（仅用于复现早期主实验/S1–S3 报告，不再是默认）。"""
        return cls(
            w_mileage=0.4,
            w_slack=0.4,
            w_waiting=0.2,
            w_sla=0.2,
            use_prediction=True,
            use_sla=True,
        )


@dataclass(frozen=True, slots=True)
class CostBreakdown:
    """原始成本分项，未归一化。单位：米 / 秒 / 秒 / 秒。"""

    mileage_m: float
    slack_loss_s: float
    waiting_delta_s: float
    sla_penalty_s: float = 0.0

    def as_tuple(self) -> tuple[float, float, float, float]:
        return (self.mileage_m, self.slack_loss_s, self.waiting_delta_s, self.sla_penalty_s)


@dataclass(frozen=True, slots=True)
class InsertionOption:
    """某骑手某个可行插入位置的单候选项。"""

    rider_id: int
    route: tuple[Stop, ...]
    pickup_index: int
    dropoff_index: int
    cost: CostBreakdown
    delivery_time_new: float
    total_wait_s: float
    total_tardiness_s: float


@dataclass(frozen=True, slots=True)
class ScoredOption:
    """归一化并按权重求和后的候选。normalized 顺序：(里程, 松弛, 等餐, SLA)。"""

    option: InsertionOption
    normalized: tuple[float, float, float, float]
    total_score: float


@dataclass(frozen=True, slots=True)
class Assignment:
    order_id: int
    rider_id: int | None
    pickup_index: int | None = None
    dropoff_index: int | None = None
    route_after: tuple[Stop, ...] | None = None
    reason: str = ""
    score: float | None = None
    breakdown: CostBreakdown | None = None
    candidates_considered: int = 0


@dataclass(frozen=True, slots=True)
class DispatchDecision:
    strategy: str
    decisions: tuple[Assignment, ...]
    elapsed_s: float = 0.0
