"""五路独立随机流与可复现随机数工具（FR-08 / Q-005 暂定口径）。"""

from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass

STREAM_NAMES: tuple[str, ...] = ("orders", "meal", "travel", "cancel", "environment")


def derive_seed(master_seed: int, stream: str) -> int:
    """SHA-256(master:stream) 派生独立子种子，不依赖进程内置 hash 随机化。"""
    if stream not in STREAM_NAMES:
        raise ValueError(f"未知随机流: {stream!r}")
    digest = hashlib.sha256(f"{master_seed}:{stream}".encode()).digest()
    return int.from_bytes(digest[:8], "big")


@dataclass(frozen=True, slots=True)
class SeedSet:
    """五路随机流的独立种子。"""

    master: int
    orders: int
    meal: int
    travel: int
    cancel: int
    environment: int

    @classmethod
    def from_master(cls, master_seed: int) -> SeedSet:
        return cls(
            master_seed,
            *(derive_seed(master_seed, name) for name in STREAM_NAMES),
        )

    def rng(self, stream: str) -> random.Random:
        value = getattr(self, stream)
        return random.Random(value)


class TravelNoiseStream:
    """行程耗时噪声：按 (rider_id, leg_no) 的计数器式随机流，不消耗共享状态。

    同一种子、同一骑手、第 n 段行程得到同一个倍数，因此不同策略之间尽量保持 CRN；
    每个倍数 = clip(1 + sigma * N(0,1), min_factor, max_factor)。
    """

    def __init__(
        self,
        seed: int,
        *,
        sigma: float = 0.10,
        min_factor: float = 0.70,
        max_factor: float = 1.50,
    ) -> None:
        if sigma < 0 or min_factor <= 0 or max_factor < min_factor:
            raise ValueError("非法的行程噪声参数")
        self.seed = int(seed)
        self.sigma = float(sigma)
        self.min_factor = float(min_factor)
        self.max_factor = float(max_factor)

    def factor(self, rider_id: int, leg_no: int) -> float:
        if rider_id < 0 or leg_no < 0:
            raise ValueError("rider_id/leg_no 必须 >=0")
        digest = hashlib.sha256(f"{self.seed}:{rider_id}:{leg_no}".encode()).digest()
        rng = random.Random(int.from_bytes(digest[:8], "big"))
        raw = 1.0 + self.sigma * rng.gauss(0.0, 1.0)
        return min(self.max_factor, max(self.min_factor, raw))
