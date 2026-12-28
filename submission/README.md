# 结项提交包 · 同城即时配送智能派单系统 v1.0

日期：2026-12-25　　状态：结项材料候选稿（需求/设计评审会签待补，视频未录制）

> 2026-12-28 补充状态：本提交包里的报告/PPT 仍是候选稿，尚未完整同步 D-010 校准、改派（S2r/S3r）、候选剪枝/E3、200×200 多种子/多策略矩阵与峰值内存、Vue 3 + Vite 迁移、Docker/CI 实测与最新测试计数；当前代码与最新结论以 [根 README](../README.md)、[HANDOFF](../HANDOFF.md)、`docs/04-测试/` 和性能基线报告为准。

## 正式文档（可编辑源 + PDF 预览）

- [项目实践报告 · Word](项目实践报告-同城即时配送智能派单系统-v1.0.docx) / [PDF](项目实践报告-同城即时配送智能派单系统-v1.0.pdf)
- [结项答辩 PPT](项目结项答辩-同城即时配送智能派单系统-v1.0.pptx) / [PDF](项目结项答辩-同城即时配送智能派单系统-v1.0.pdf)
- [答辩讲稿（5分钟）](../docs/06-结项/答辩讲稿-v1.0.md)

## 需求与设计（v0.1 草案，未正式冻结）

- [SRS](../docs/02-需求/SRS-v0.1.md) · [信息结构表](../docs/02-需求/信息结构表-v0.1.md) · [指标字典](../docs/02-需求/指标字典-v0.1.md)
- [用例模型](../docs/02-需求/用例模型.puml) · [需求跟踪矩阵](../docs/02-需求/需求跟踪矩阵.md)
- [领域模型与架构](../docs/03-设计/领域模型与架构-v0.1.md) · [接口数据契约](../docs/03-设计/接口数据契约-v0.1.md) · [算法设计](../docs/03-设计/算法设计-v0.1.md)
- [仿真与场景设计](../docs/03-设计/仿真与场景设计-v0.1.md) · [Web与API实现](../docs/03-设计/Web与API实现-v0.1.md)

## 测试、实验与性能证据

- [测试报告](../docs/04-测试/测试报告-v0.1.md)：79 Python tests + 1 Vue/Vitest 项，覆盖率 88.12%，ruff/mypy 通过
- [主实验报告](../results/experiments/main-5seed-eps010/report.md)：5种子×4策略，20次（旧 v0.1 权重历史结果）；原始 `runs.json/csv`、聚合 `aggregate.csv`、效应 `effects.csv`
- [ε 扫描报告](../results/experiments/epsilon-scan-5seed/report.md)：ε∈{0,.1,.2}，60次（旧权重历史）
- [权重校准验证](../docs/04-测试/权重校准验证-v0.1.md)：D-010 校准权重在全新 seeds 2001–2005 验证优于 S0
- [改派验证](../docs/04-测试/改派验证-v0.1.md)：S2r/S3r 5 seed 验证
- [实验分析](../docs/04-测试/实验分析-v0.1.md)：旧 v0.1 权重的 S3 负结果、原因假设与限制
- [性能基线 E1/E2/E3](../docs/04-测试/性能基线报告-v0.1.md) · [K8 原始数据](../results/benchmarks/k8-single-batch.json) · 剪枝/200×200 结果见 `results/benchmarks/`
- [K9 复现性记录](../results/reproducibility/main-seed42.json)（seed42 四策略各跑两次全一致）
- [报告用图](../results/figures/)（由 `scripts/make_figures.py` 从原始结果生成）

## 部署与运行

- [部署手册](../docs/05-过程/部署手册-v0.1.md) · [Dockerfile](../Dockerfile) · [docker-compose](../docker-compose.yml)
- CI：[Gitea workflow](../.gitea/workflows/ci.yml) · [GitHub workflow](../.github/workflows/ci.yml)
- 一键命令（在仓库根目录运行；本机依赖在 `.pydeps/`，见根 README）：

```powershell
$env:PYTHONPATH = "$PWD\.pydeps;$PWD\src"
python -m dispatch experiment --config configs/experiment-main.yaml --out results/experiments/main-5seed-eps010
python -m dispatch repro --config configs/experiment-main.yaml --seeds 42
python -m dispatch benchmark
python -m dispatch web --port 8000
```

## 尚未补齐（不得在答辩中声称已完成）

1. 两段实际录制视频（3–5 分钟成果、5–8 分钟开发过程）；本包只有 5 分钟讲稿。
2. Docker 镜像由 GitHub Actions 实际构建并通过容器冒烟（run 52291346299）；本机无 Docker，未做本地镜像构建。
3. Vue 3 + Vite 前端已实现并经 Vite build、Vitest/jsdom、FastAPI 资源测试与真实 Edge 无头 Playwright 端到端冒烟验证（`results/screenshots/mvp_browser_smoke_vue.json`）；旧原生页面保留 `/legacy`。
4. 需求/设计评审双方签字的正式 v1.0 会签、4 次迭代评审记录、用户试用报告。
5. 用户/部署手册仍为 v0.1 草案（当前部署手册覆盖运行方式），未写独立完整用户手册。
6. PostgreSQL 持久化未做；200×200 3 seed（2001–2003）× 4 策略（S0–S3）完整日矩阵已补：每组合独立子进程，进程峰值 RSS **233.3–234.5MB**（基线约25MB），墙钟均值 S0 280.1s、S1 269.7s、S2 239.6s、S3 234.8s，LRU 256 每次生效（`results/benchmarks/stress-200x200-day-matrix.json`）。旧 seeds 42–46 的 60 次 ε 扫描已按 D-010 重跑（`results/experiments/epsilon-scan-calibrated-5seed/`，S2c 在三个 ε 下 K1 均高于 S0）。改派（S2r/S3r，K6>0）、候选剪枝与 E3 遗憾率、距离表 LRU 上限、200×200 单批与单 seed 完整日压测（S3 260.8s、S0 230.0s）已在代码中实现并验证，但报告/PPT 尚未同步。
7. 旧 v0.1 权重下的 S3 负结果已由 D-010 校准验证替代；本提交包报告/PPT 尚未按新结论重写，答辩时不得把旧稿负结论当作当前结论。
