"""FR-03 路网与 A* 的单元测试（TDD 首轮：先以需求验收要点写断言）。"""

from __future__ import annotations

import math
import random
from collections import deque
from heapq import heappop, heappush

import pytest

from dispatch.domain.network import (
    SPEED_LEVELS_MPS,
    CongestionSnapshot,
    NetworkError,
    RoadNetwork,
    generate_grid_network,
)


def _reference_dijkstra(
    net: RoadNetwork, src: int, dst: int, snap: CongestionSnapshot
) -> float | None:
    best = {src: 0.0}
    heap = [(0.0, src)]
    while heap:
        d, u = heappop(heap)
        if d != best.get(u):
            continue
        if u == dst:
            return d
        for e in net.edges(u):
            nd = d + snap.travel_time_s(e)
            if nd < best.get(e.target, math.inf) - 1e-12:
                best[e.target] = nd
                heappush(heap, (nd, e.target))
    return None


def _reachable(net: RoadNetwork, src: int, reverse: bool = False) -> set[int]:
    rev: list[list[int]] = [[] for _ in range(net.node_count)]
    if reverse:
        for u in range(net.node_count):
            for e in net.edges(u):
                rev[e.target].append(u)
    seen = {src}
    q = deque([src])
    while q:
        u = q.popleft()
        nxt = rev[u] if reverse else [e.target for e in net.edges(u)]
        for v in nxt:
            if v not in seen:
                seen.add(v)
                q.append(v)
    return seen


def test_grid_is_deterministic_and_strongly_connected() -> None:
    net = generate_grid_network(60, seed=0)
    assert net.node_count == 3600
    assert net.edge_count() > 3600
    assert _reachable(net, 0) == set(range(net.node_count))
    assert _reachable(net, net.node_count - 1, reverse=True) == set(range(net.node_count))
    # 多 seed 的网格也应连通（单行线偏移改变）
    for seed in range(1, 5):
        n = generate_grid_network(60, seed=seed)
        assert _reachable(n, 0) == set(range(n.node_count))
        assert _reachable(n, n.node_count - 1, reverse=True) == set(range(n.node_count))
    # 同 seed 边结构完全一致
    a = generate_grid_network(20, seed=7)
    b = generate_grid_network(20, seed=7)
    assert [(u, e) for u in range(a.node_count) for e in a.edges(u)] == [
        (u, e) for u in range(b.node_count) for e in b.edges(u)
    ]


def test_default_grid_has_heterogeneous_speeds_and_one_way_edges() -> None:
    net = generate_grid_network(60, seed=0)
    kinds = {e.speed_class for u in range(net.node_count) for e in net.edges(u)}
    assert kinds == {0, 1, 2}
    # 至少存在一个有向边不是双向边
    pairs = {(u, e.target) for u in range(net.node_count) for e in net.edges(u)}
    assert any((v, u) not in pairs for u, v in pairs)
    # 单行线不可逆（随机取一条，确认反向查询不等于原路）
    for u, v in pairs:
        if (v, u) not in pairs:
            assert net.shortest_path(v, u) is not None  # 仍可绕行
            break


def test_astar_matches_dijkstra_on_grid_snapshots() -> None:
    net = generate_grid_network(12, seed=3)
    rng = random.Random(42)
    snaps = [
        CongestionSnapshot.calm(),
        CongestionSnapshot(1, (1.8, 1.3, 1.0)),
        CongestionSnapshot(2, (1.0, 2.0, 2.5)),
    ]
    for _ in range(25):
        s = rng.randrange(net.node_count)
        d = rng.randrange(net.node_count)
        snap = rng.choice(snaps)
        got = net.shortest_path(s, d, snap)
        want = _reference_dijkstra(net, s, d, snap)
        if want is None:
            assert got is None
        else:
            assert got is not None
            assert got.travel_time_s == pytest.approx(want, rel=1e-12, abs=1e-12)
            assert got.path[0] == s and got.path[-1] == d
            # 路径时间/距离可由边权复算
            t = 0.0
            dist = 0.0
            for u, v in zip(got.path, got.path[1:], strict=False):
                e = next(e for e in net.edges(u) if e.target == v)
                t += snap.travel_time_s(e)
                dist += e.distance_m
            assert t == pytest.approx(got.travel_time_s, rel=1e-12)
            assert dist == pytest.approx(got.distance_m, rel=1e-12)


def test_astar_heuristic_is_admissible_and_consistent() -> None:
    net = generate_grid_network(10, seed=1)
    snap = CongestionSnapshot(5, (2.0, 1.5, 1.2))
    rng = random.Random(7)
    for _ in range(10):
        s, d = rng.randrange(net.node_count), rng.randrange(net.node_count)
        p = net.shortest_path(s, d, snap)
        assert p is not None
        assert net.heuristic_s(s, d) <= p.travel_time_s + 1e-9
        for u in p.path:
            for e in net.edges(u):
                assert (
                    net.heuristic_s(u, d)
                    <= snap.travel_time_s(e) + net.heuristic_s(e.target, d) + 1e-9
                )


def test_one_way_and_unreachable_are_respected() -> None:
    net = RoadNetwork(2, spacing_m=100)
    net.add_edge(0, 1, distance_m=100, speed_class=2)
    assert net.shortest_path(0, 1) is not None
    assert net.shortest_path(1, 0) is None
    misses = net.cache_stats().misses
    assert net.shortest_path(1, 0) is None
    assert net.cache_stats().misses == misses  # 不可达结果也缓存，不重复搜索


def test_congestion_snapshot_changes_route_choice_and_eta() -> None:
    # 0->1->3 快速主干道；0->2->3 慢速支路。拥堵只让主干道变慢。
    net = RoadNetwork(2, spacing_m=100)
    net.add_edge(0, 1, distance_m=100, speed_class=2)
    net.add_edge(1, 3, distance_m=100, speed_class=2)
    net.add_edge(0, 2, distance_m=100, speed_class=0)
    net.add_edge(2, 3, distance_m=100, speed_class=0)
    calm = CongestionSnapshot.calm()
    p1 = net.shortest_path(0, 3, calm)
    assert p1 is not None and p1.path == (0, 1, 3)
    assert p1.travel_time_s == pytest.approx(200 / 12.0)
    jam = CongestionSnapshot(1, (1.0, 1.0, 3.0))
    p2 = net.shortest_path(0, 3, jam)
    assert p2 is not None and p2.path == (0, 2, 3)
    assert p2.travel_time_s == pytest.approx(200 / 5.0)
    assert p2.travel_time_s > p1.travel_time_s
    with pytest.raises(NetworkError):
        CongestionSnapshot(2, (0.5, 1.0, 1.0))


def test_lru_cache_hits_eviction_and_snapshot_isolation() -> None:
    net = generate_grid_network(8, seed=0, cache_size=2)
    s, d = 0, net.node_count - 1
    assert net.cache_stats().hits == 0
    a = net.shortest_path(s, d)
    b = net.shortest_path(s, d)
    assert a == b and b is not None
    st = net.cache_stats()
    assert (st.hits, st.misses, st.size) == (1, 1, 1)

    c = net.shortest_path(s, d, CongestionSnapshot(1, (1.2, 1.0, 1.0)))
    assert c != a
    assert net.cache_stats().size == 2
    _ = net.shortest_path(0, 1)  # 触发驱逐
    st = net.cache_stats()
    assert st.evictions == 1 and st.size == 2
    assert st.hit_rate is not None and 0 < st.hit_rate < 1
    # 被驱逐的查询重算，结果一致
    assert net.shortest_path(s, d) == a
    net.clear_cache()
    assert net.cache_stats().size == 0 and net.cache_stats().hits == 0


def test_distance_table_cache_lru_eviction_and_reset() -> None:
    net = generate_grid_network(8, seed=0, table_cache_size=2)
    assert net.travel_metrics(0, 1) is not None
    assert net.distance_table_count == 1
    assert net.travel_metrics(0, 2) is not None
    assert net.distance_table_count == 2
    # 命中目的地1，使其成为最近使用；再查目的地3应淘汰最久未用的目的地2
    assert net.travel_metrics(0, 1) is not None
    assert net.travel_metrics(0, 3) is not None
    assert net.distance_table_count == 2
    assert net.cache_stats().evictions == 1 and net.table_evictions == 1
    hits_before = net.cache_stats().hits
    assert net.travel_metrics(0, 1) is not None
    assert net.cache_stats().hits == hits_before + 1
    misses_before = net.cache_stats().misses
    assert net.travel_metrics(0, 2) is not None  # 目的地2已被淘汰，需重建
    assert net.cache_stats().misses == misses_before + 1
    net.clear_cache()
    assert net.distance_table_count == 0 and net.table_evictions == 0
    with pytest.raises(NetworkError):
        RoadNetwork(4, table_cache_size=-1)


def test_origin_equals_destination_and_invalid_nodes() -> None:
    net = generate_grid_network(4)
    p = net.shortest_path(5, 5)
    assert p is not None and p.path == (5,) and p.distance_m == 0 and p.travel_time_s == 0
    with pytest.raises(NetworkError):
        net.shortest_path(-1, 2)
    with pytest.raises(NetworkError):
        net.shortest_path(0, net.node_count)


def test_grid_size_200_configurable_without_changing_code() -> None:
    net = generate_grid_network(200, seed=0, cache_size=64)
    assert net.node_count == 40000
    p = net.shortest_path(0, net.node_count - 1, CongestionSnapshot(0, (1.0, 1.0, 1.0)))
    assert p is not None
    assert p.travel_time_s > 0
    assert SPEED_LEVELS_MPS == (5.0, 8.0, 12.0)


def test_travel_metrics_matches_astar_and_caches_by_destination() -> None:
    net = generate_grid_network(10, seed=2)
    snap = CongestionSnapshot(4, (1.3, 1.1, 1.0))
    rng = random.Random(99)
    for _ in range(20):
        s, d = rng.randrange(net.node_count), rng.randrange(net.node_count)
        path = net.shortest_path(s, d, snap)
        metrics = net.travel_metrics(s, d, snap)
        if path is None:
            assert metrics is None
        else:
            assert metrics is not None
            assert metrics[0] == pytest.approx(path.travel_time_s, rel=1e-12)
            assert metrics[1] == pytest.approx(path.distance_m, rel=1e-12)
    before = net.cache_stats()
    fast = net.travel_metrics(0, 1, snap)
    fast_again = net.travel_metrics(0, 1, snap)
    after = net.cache_stats()
    assert fast_again == fast
    assert after.hits > before.hits  # 同一目标节点的表已命中
    slow = net.shortest_path(0, 1, snap)
    assert fast is not None and slow is not None
    assert fast[0] == pytest.approx(slow.travel_time_s) and fast[1] == pytest.approx(
        slow.distance_m
    )
    net.reset_stats()
    mid = net.cache_stats()
    assert mid.hits == 0 and mid.misses == 0
    # 保留表，仍能命中
    assert net.travel_metrics(0, 1, snap) == fast
    assert net.cache_stats().hits == 1 and net.cache_stats().misses == 0
    net.clear_cache()
    assert net.cache_stats().size == 0 and net.cache_stats().hits == 0
    assert net.travel_metrics(0, 0, snap) == (0.0, 0.0)


def test_road_network_custom_speeds_are_used_by_both_search_paths() -> None:
    net = RoadNetwork(2, speeds=(1.0, 2.0, 4.0))
    net.add_edge(0, 1, distance_m=400.0, speed_class=2)
    snap = CongestionSnapshot(1, (1.0, 1.0, 1.5))
    path = net.shortest_path(0, 1, snap)
    fast = net.travel_metrics(0, 1, snap)
    assert path is not None and fast is not None
    expected = 400.0 / 4.0 * 1.5
    assert path.travel_time_s == pytest.approx(expected)
    assert fast[0] == pytest.approx(expected)
    assert net.heuristic_s(0, 1) >= 0
