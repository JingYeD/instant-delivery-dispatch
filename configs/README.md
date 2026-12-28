# configs

实验场景与策略 YAML，由 `dispatch.experiment.config.load_experiment_spec` 加载（未知字段会被拒绝）。

- `experiment-smoke.yaml`：12×12 路网、4 骑手、600 秒、seed 101/102，用于 Web 演示与快速冒烟；
- `experiment-main.yaml`：60×60 路网、60 骑手、1000 单/日、seeds 42–46，主消融；
- `experiment-epsilon.yaml`：ε 扫描（历史 v0.1 权重结果）；
- `experiment-reassignment.yaml`：主场景、seeds 2001–2005，S2/S2r/S3/S3r 改派（K6）对照；
- `experiment-stress-200.yaml`：200×200、2001 单种子、S3、`table_cache_size: 256`，完整日压测（仅性能记录）；
- `experiment-stress-200-s0.yaml`：同场景的 S0 完整日压测补充（230.0s，K1=0.464）；
- `experiment-stress-200-matrix.yaml`：同场景的 3 seed（2001–2003）× 4 策略（S0–S3）完整日矩阵，配合 `scripts/run_stress_200_day_matrix.py` 测进程峰值 RSS；已跑完，峰值 RSS 233.3–234.5MB，结果见 `results/benchmarks/stress-200x200-day-matrix.json`。

默认路网 60×60，压测 200×200 只需改 `scenario.network_size`；字段 schema 见 `dispatch/simulation/scenario.py` 与 `dispatch/experiment/runner.py`。
