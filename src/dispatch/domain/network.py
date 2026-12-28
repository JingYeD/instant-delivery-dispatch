"""异质有向路网、时变拥堵快照与 A* 最短路。

需求：FR-03 / 规划书 3.2、3.4、3.5。
- 边具有物理长度、限速等级与方向（单行线）；
- 每个派单周期使用一个冻结的 CongestionSnapshot，仅按速度等级给出 >=1 的时耗倍数；
- A* 的启发式为 欧氏距离 / 最大速度，在拥堵只降速的前提下可采纳；
- LRU 缓存键包含终点与整个快照，不改变结果，只减少重复查询。
"""

from __future__ import annotations

import math
from array import array
from collections import OrderedDict
from dataclasses import dataclass
from heapq import heappop, heappush
from random import Random

#: 速度等级：0=支路，1=次干道，2=主干道（米/秒）。
SPEED_LEVELS_MPS: tuple[float, float, float] = (5.0, 8.0, 12.0)
MAX_SPEED_MPS: float = max(SPEED_LEVELS_MPS)


class NetworkError(ValueError):
    """路网输入/查询参数非法。"""


@dataclass(frozen=True, slots=True)
class Edge:
    """一条有向边。travel time = distance_m / SPEED_LEVELS_MPS[kind] * congestion factor。"""

    target: int
    distance_m: float
    speed_class: int


@dataclass(frozen=True, slots=True)
class CongestionSnapshot:
    """一个派单周期内冻结的外生拥堵快照。

    factors[k] 是速度等级 k 的通行时间倍数（>=1.0 表示拥堵只让通行变慢）。
    """

    snapshot_id: int
    factors: tuple[float, float, float] = (1.0, 1.0, 1.0)

    def __post_init__(self) -> None:
        if len(self.factors) != len(SPEED_LEVELS_MPS):
            raise NetworkError("congestion factors 必须与速度等级数量一致")
        for f in self.factors:
            if not math.isfinite(f) or f < 1.0:
                raise NetworkError("congestion factor 必须为 >=1 的有限数")

    @classmethod
    def calm(cls, snapshot_id: int = 0) -> CongestionSnapshot:
        return cls(snapshot_id, (1.0, 1.0, 1.0))

    def travel_time_s(self, edge: Edge) -> float:
        return edge.distance_m / SPEED_LEVELS_MPS[edge.speed_class] * self.factors[edge.speed_class]


@dataclass(frozen=True, slots=True)
class PathResult:
    """最短路查询结果：完整节点序列、物理距离与预计行驶时间。"""

    path: tuple[int, ...]
    distance_m: float
    travel_time_s: float


@dataclass(slots=True)
class CacheStats:
    hits: int = 0
    misses: int = 0
    evictions: int = 0
    size: int = 0
    max_entries: int = 0

    @property
    def hit_rate(self) -> float | None:
        total = self.hits + self.misses
        return None if total == 0 else self.hits / total


class RoadNetwork:
    """可配置的异质有向图。节点编号为 row * size + col。"""

    def __init__(
        self,
        size: int,
        *,
        spacing_m: float = 120.0,
        speeds: tuple[float, ...] = SPEED_LEVELS_MPS,
        cache_size: int = 8192,
        table_cache_size: int = 0,
    ) -> None:
        if size < 2:
            raise NetworkError("size 至少为 2")
        if spacing_m <= 0:
            raise NetworkError("spacing_m 必须为正")
        if len(speeds) != len(SPEED_LEVELS_MPS) or any(s <= 0 for s in speeds):
            raise NetworkError("speeds 数量必须与速度等级一致且均为正")
        self.size = size
        self.spacing_m = float(spacing_m)
        self.speeds = tuple(float(s) for s in speeds)
        self.max_speed_mps = max(self.speeds)
        if cache_size < 0:
            raise NetworkError("cache_size 不能为负")
        if table_cache_size < 0:
            raise NetworkError("table_cache_size 不能为负")
        self._cache_max = cache_size
        #: 反图距离表缓存上限；0 表示不限制（默认，保持历史行为可复现）。
        self._table_cache_max = table_cache_size
        self._adj: list[list[Edge]] = [[] for _ in range(size * size)]
        # (row, col) -> (x, y) meters
        self._coords: list[tuple[float, float]] = [
            (float(c * spacing_m), float(r * spacing_m)) for r in range(size) for c in range(size)
        ]
        self._cache: OrderedDict[tuple[int, int, int, tuple[float, ...]], PathResult | None] = (
            OrderedDict()
        )
        self._hits = 0
        self._misses = 0
        self._evictions = 0
        # 目标导向反图距离表：key=(destination, snapshot_id, factors) -> (ETA[], 距离[])
        self._tables: OrderedDict[
            tuple[int, int, tuple[float, ...]], tuple[array[float], array[float]]
        ] = OrderedDict()
        self._table_hits = 0
        self._table_misses = 0
        self._table_evictions = 0
        self._reverse_adj: list[list[tuple[int, float, int]]] | None = None

    # ------------------------------------------------------------------ graph
    @property
    def node_count(self) -> int:
        return len(self._adj)

    def node_id(self, row: int, col: int) -> int:
        if not (0 <= row < self.size and 0 <= col < self.size):
            raise NetworkError(f"节点越界: ({row}, {col})")
        return row * self.size + col

    def row_col(self, node: int) -> tuple[int, int]:
        self._check_node(node)
        return divmod(node, self.size)

    def _check_node(self, node: int) -> None:
        if not isinstance(node, int) or isinstance(node, bool) or not (0 <= node < self.node_count):
            raise NetworkError(f"节点编号非法: {node!r}")

    def add_edge(
        self, source: int, target: int, *, distance_m: float | None = None, speed_class: int
    ) -> None:
        """添加一条有向边；用于生成器与单元测试。"""
        self._check_node(source)
        self._check_node(target)
        if source == target:
            raise NetworkError("不允许自环")
        if speed_class not in range(len(SPEED_LEVELS_MPS)):
            raise NetworkError(f"未知速度等级: {speed_class}")
        if distance_m is None:
            sx, sy = self._coords[source]
            tx, ty = self._coords[target]
            distance_m = math.hypot(tx - sx, ty - sy)
        if not math.isfinite(distance_m) or distance_m <= 0:
            raise NetworkError("边长必须为正")
        self._adj[source].append(Edge(target, float(distance_m), speed_class))
        self._adj[source].sort(key=lambda e: e.target)

    def edges(self, node: int) -> tuple[Edge, ...]:
        self._check_node(node)
        return tuple(self._adj[node])

    def edge_count(self) -> int:
        return sum(len(v) for v in self._adj)

    def coords(self, node: int) -> tuple[float, float]:
        self._check_node(node)
        return self._coords[node]

    def heuristic_s(self, node: int, goal: int) -> float:
        """A* 启发式：欧氏直线距离 / 最大速度（秒）。"""
        self._check_node(node)
        self._check_node(goal)
        nx, ny = self._coords[node]
        gx, gy = self._coords[goal]
        return math.hypot(gx - nx, gy - ny) / self.max_speed_mps

    def clear_cache(self) -> None:
        self._cache.clear()
        self._tables.clear()
        self._hits = self._misses = self._evictions = 0
        self._table_hits = self._table_misses = self._table_evictions = 0

    def reset_stats(self) -> None:
        """只清统计计数，保留已算出的距离表/路径缓存（同一 Scenario 多策略复用）。"""
        self._hits = self._misses = self._evictions = 0
        self._table_hits = self._table_misses = self._table_evictions = 0

    @property
    def distance_table_count(self) -> int:
        """当前缓存的反图全源距离表数量（压力测试/内存诊断用）。"""
        return len(self._tables)

    @property
    def table_evictions(self) -> int:
        """因距离表缓存上限而淘汰的表数量。"""
        return self._table_evictions

    def cache_stats(self) -> CacheStats:
        return CacheStats(
            self._hits + self._table_hits,
            self._misses + self._table_misses,
            self._evictions + self._table_evictions,
            len(self._cache) + len(self._tables),
            self._cache_max,
        )

    def _reverse_edges(self) -> list[list[tuple[int, float, int]]]:
        if self._reverse_adj is None:
            rev: list[list[tuple[int, float, int]]] = [[] for _ in range(self.node_count)]
            for u, edges in enumerate(self._adj):
                for edge in edges:
                    rev[edge.target].append((u, edge.distance_m, edge.speed_class))
            for neighbors in rev:
                neighbors.sort(key=lambda item: item[0])
            self._reverse_adj = rev
        return self._reverse_adj

    def _build_distance_table(
        self, destination: int, snapshot: CongestionSnapshot
    ) -> tuple[array[float], array[float]]:
        n = self.node_count
        best_time: list[float] = [math.inf] * n
        best_distance: list[float] = [0.0] * n
        best_time[destination] = 0.0
        heap: list[tuple[float, int]] = [(0.0, destination)]
        rev = self._reverse_edges()
        while heap:
            current_time, v = heappop(heap)
            if current_time != best_time[v]:
                continue
            for u, distance_m, speed_class in rev[v]:
                edge_time = distance_m / self.speeds[speed_class] * snapshot.factors[speed_class]
                candidate = current_time + edge_time
                if candidate < best_time[u] - 1e-12:
                    best_time[u] = candidate
                    best_distance[u] = best_distance[v] + distance_m
                    heappush(heap, (candidate, u))
        return array("d", best_time), array("d", best_distance)

    def travel_metrics(
        self, origin: int, destination: int, snapshot: CongestionSnapshot | None = None
    ) -> tuple[float, float] | None:
        """高频路径查询：返回 (ETA秒, 距离米)，按目标节点缓存一次反图全源结果。

        与 shortest_path 求同一最小 ETA 目标；不返回具体路径，供成本/仿真热路径调用。
        """
        self._check_node(origin)
        self._check_node(destination)
        if snapshot is None:
            snapshot = CongestionSnapshot.calm()
        if not isinstance(snapshot, CongestionSnapshot):
            raise NetworkError("snapshot 必须是 CongestionSnapshot")
        if origin == destination:
            return 0.0, 0.0
        key = (destination, snapshot.snapshot_id, snapshot.factors)
        table = self._tables.get(key)
        if table is None:
            table = self._build_distance_table(destination, snapshot)
            self._tables[key] = table
            if self._table_cache_max > 0 and len(self._tables) > self._table_cache_max:
                # LRU：仿真按时间前进时，旧快照的表自然变成最久未用并被淘汰。
                self._tables.popitem(last=False)
                self._table_evictions += 1
            self._table_misses += 1
        else:
            self._tables.move_to_end(key)
            self._table_hits += 1
        time_s = float(table[0][origin])
        if math.isinf(time_s):
            return None
        return time_s, float(table[1][origin])

    def _remember(
        self, key: tuple[int, int, int, tuple[float, ...]], value: PathResult | None
    ) -> None:
        if self._cache_max == 0:
            return
        if key in self._cache:
            self._cache.move_to_end(key)
            self._cache[key] = value
            return
        if len(self._cache) >= self._cache_max:
            self._cache.popitem(last=False)
            self._evictions += 1
        self._cache[key] = value

    # ------------------------------------------------------------------ search
    def shortest_path(
        self,
        origin: int,
        destination: int,
        snapshot: CongestionSnapshot | None = None,
    ) -> PathResult | None:
        """在冻结快照下求 origin→destination 的最小 ETA 路径；不可达返回 None。"""
        self._check_node(origin)
        self._check_node(destination)
        if snapshot is None:
            snapshot = CongestionSnapshot.calm()
        if not isinstance(snapshot, CongestionSnapshot):
            raise NetworkError("snapshot 必须是 CongestionSnapshot")
        key = (origin, destination, snapshot.snapshot_id, snapshot.factors)
        if key in self._cache:
            self._hits += 1
            self._cache.move_to_end(key)
            return self._cache[key]
        self._misses += 1
        result = self._astar(origin, destination, snapshot)
        self._remember(key, result)
        return result

    def _astar(
        self, origin: int, destination: int, snapshot: CongestionSnapshot
    ) -> PathResult | None:
        if origin == destination:
            return PathResult((origin,), 0.0, 0.0)
        g_time: dict[int, float] = {origin: 0.0}
        g_dist: dict[int, float] = {origin: 0.0}
        parent: dict[int, int] = {}
        # heap entries: (f, g, node) -> deterministic tie-break by node id.
        heap: list[tuple[float, float, int]] = [
            (self.heuristic_s(origin, destination), 0.0, origin)
        ]
        closed: set[int] = set()
        while heap:
            _, current_g, u = heappop(heap)
            if u in closed:
                continue
            if current_g > g_time.get(u, math.inf) + 1e-12:
                continue
            closed.add(u)
            if u == destination:
                path = [u]
                while path[-1] != origin:
                    path.append(parent[path[-1]])
                path.reverse()
                return PathResult(tuple(path), g_dist[destination], g_time[destination])
            for edge in self._adj[u]:
                v = edge.target
                if v in closed:
                    continue
                edge_time = (
                    edge.distance_m
                    / self.speeds[edge.speed_class]
                    * snapshot.factors[edge.speed_class]
                )
                tentative = current_g + edge_time
                if tentative < g_time.get(v, math.inf) - 1e-12:
                    g_time[v] = tentative
                    g_dist[v] = g_dist[u] + edge.distance_m
                    parent[v] = u
                    f = tentative + self.heuristic_s(v, destination)
                    heappush(heap, (f, tentative, v))
        return None


def generate_grid_network(
    size: int = 60,
    *,
    spacing_m: float = 120.0,
    seed: int = 0,
    cache_size: int = 8192,
    table_cache_size: int = 0,
) -> RoadNetwork:
    """确定性生成异质网格路网。

    - 主干道：每 10 行/列一条；次干道：每 5 行/列一条；其余支路；
    - 单行线：每 7 行的一个横向路段仅向东，每 9 列的一个纵向路段仅向南；
    - seed 只改变干道/单行线的偏移，不改变规模；默认统计上强连通，测试会验证。
    """
    if size < 2:
        raise NetworkError("size 至少为 2")
    rng = Random(seed)
    arterial_offset = rng.randrange(10)
    collector_offset = rng.randrange(5)
    one_way_row_offset = rng.randrange(7)
    one_way_col_offset = rng.randrange(9)
    net = RoadNetwork(
        size, spacing_m=spacing_m, cache_size=cache_size, table_cache_size=table_cache_size
    )

    def road_class(index: int) -> int:
        if (index - arterial_offset) % 10 == 0:
            return 2
        if (index - collector_offset) % 5 == 0:
            return 1
        return 0

    for r in range(size):
        for c in range(size):
            u = r * size + c
            if c + 1 < size:
                v = u + 1
                cls = road_class(r)
                east_only = (r - one_way_row_offset) % 7 == 0
                net.add_edge(u, v, speed_class=cls)
                if not east_only:
                    net.add_edge(v, u, speed_class=cls)
            if r + 1 < size:
                v = u + size
                cls = road_class(c)
                south_only = (c - one_way_col_offset) % 9 == 0
                net.add_edge(u, v, speed_class=cls)
                if not south_only:
                    net.add_edge(v, u, speed_class=cls)
    return net
