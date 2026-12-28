"""矩形最小费用指派（匈牙利算法），用于外层容量匹配（FR-06）。

行 = 订单；列 = 骑手容量复制列 + 虚拟列。cols >= rows。返回每行选中的列号。
并列时保留较小列号（调用方约定列顺序：rider_id 升序、复制列、虚拟列），以保证确定性。
"""

from __future__ import annotations

from collections.abc import Sequence
from math import inf


def solve_assignment(cost_matrix: Sequence[Sequence[float]]) -> list[int]:
    if not cost_matrix:
        return []
    n = len(cost_matrix)
    m = len(cost_matrix[0])
    if any(len(row) != m for row in cost_matrix):
        raise ValueError("成本矩阵必须是矩形")
    if m < n:
        raise ValueError("列数必须不少于行数（不足时请加虚拟列）")
    # 1-indexed potentials / matching, cp-algorithms 的 Hungarian 实现。
    u = [0.0] * (n + 1)
    v = [0.0] * (m + 1)
    p = [0] * (m + 1)
    way = [0] * (m + 1)
    for i in range(1, n + 1):
        p[0] = i
        j0 = 0
        minv = [inf] * (m + 1)
        used = [False] * (m + 1)
        while True:
            used[j0] = True
            i0 = p[j0]
            delta = inf
            j1 = 0
            row = cost_matrix[i0 - 1]
            for j in range(1, m + 1):
                if not used[j]:
                    cur = float(row[j - 1]) - u[i0] - v[j]
                    if cur < minv[j]:
                        minv[j] = cur
                        way[j] = j0
                    if minv[j] < delta:
                        delta = minv[j]
                        j1 = j
            if delta == inf:
                raise ValueError("成本矩阵没有可行的有限费用指派")
            for j in range(m + 1):
                if used[j]:
                    u[p[j]] += delta
                    v[j] -= delta
                elif j > 0:
                    minv[j] -= delta
            j0 = j1
            if p[j0] == 0:
                break
        while True:
            j1 = way[j0]
            p[j0] = p[j1]
            j0 = j1
            if j0 == 0:
                break
    assignment = [-1] * n
    for j in range(1, m + 1):
        if p[j] != 0:
            assignment[p[j] - 1] = j - 1
    if any(col < 0 for col in assignment):  # pragma: no cover - algorithm invariant
        raise AssertionError("指派不完整")
    return assignment


def assignment_cost(cost_matrix: Sequence[Sequence[float]], assignment: Sequence[int]) -> float:
    return sum(float(cost_matrix[i][col]) for i, col in enumerate(assignment))
