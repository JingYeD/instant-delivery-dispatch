# 结项提交包 · 同城即时配送智能派单系统 v1.0

日期：2026-12-25（2026-12-28 同步）　　状态：结项材料 v1.0（需求/设计正式会签、用户试用/视频待补）

> 2026-12-28 同步：项目实践报告/答辩 PPT 已按 D-010 校准验证、S0n 最近骑手基线、旧 seeds 校准 ε 扫描、200×200 多种子/多策略矩阵与峰值内存、Vue 3 + Vite、Docker/CI 实测、用户管理/订单 CRUD/台账派单/真实地图/Web 批量实验扩展及最新测试计数重建；旧 v0.1 负结果保留为过程证据。当前代码与最新结论以 [根 README](../README.md)、[分工文件](../分工文件.md)、[使用说明](../使用说明.md)、`docs/04-测试/` 和性能基线报告为准。

## 正式文档（可编辑源 + PDF 预览）

- [项目实践报告 · Word](项目实践报告-同城即时配送智能派单系统-v1.0.docx) / [PDF](项目实践报告-同城即时配送智能派单系统-v1.0.pdf)
- [结项答辩 PPT](项目结项答辩-同城即时配送智能派单系统-v1.0.pptx) / [PDF](项目结项答辩-同城即时配送智能派单系统-v1.0.pdf)
- [答辩讲稿（5分钟）](../docs/06-结项/答辩讲稿-v1.0.md)
- [系统使用说明](../使用说明.md) · [项目分工与维护说明](../分工文件.md)

## 需求与设计（v0.1 草案，未正式冻结）

- [SRS](../docs/02-需求/SRS-v0.1.md) · [信息结构表](../docs/02-需求/信息结构表-v0.1.md) · [指标字典](../docs/02-需求/指标字典-v0.1.md)
- [用例模型](../docs/02-需求/用例模型.puml) · [需求跟踪矩阵](../docs/02-需求/需求跟踪矩阵.md)
- [领域模型与架构](../docs/03-设计/领域模型与架构-v0.1.md) · [接口数据契约](../docs/03-设计/接口数据契约-v0.1.md) · [算法设计](../docs/03-设计/算法设计-v0.1.md)
- [仿真与场景设计](../docs/03-设计/仿真与场景设计-v0.1.md) · [Web与API实现](../docs/03-设计/Web与API实现-v0.1.md)

## 测试、实验与性能证据

- [测试报告](../docs/04-测试/测试报告-v0.1.md)：87 Python tests + 3 Vue/Vitest 项，覆盖率 87.54%，ruff/mypy 通过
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
2. 需求/设计评审双方签字的正式 v1.0 会签、4 次迭代评审记录、用户试用报告。
3. [使用说明](../使用说明.md) 已覆盖启动、调度台、业务后台、真实地图、历史管理、Web 批量实验与边界；部署手册仍为 v0.1；若课程要求独立成册的《用户手册》，可在使用说明基础上按模板另存。
4. PostgreSQL 持久化未做；本地 Web 运行历史、用户/会话、订单均使用 SQLite（`runs.sqlite3` + `business.sqlite3`）。
5. K7 归因规则、K10/K11 指标口径与取消规则仍需评审冻结；旧 seeds 42–46 主实验目录保留 v0.1 历史数据，D-010 校准验证与校准 ε 扫描结果见 `results/experiments/`。
6. 用户管理/订单 CRUD 已实现，但认证是本地单机演示级别；pending 订单可一键派单并回填终态，但台账订单与自动生成订单不混合，出餐时长按配置均值估算；真实地图依赖 OSM 外网瓦片，合成路网为上海演示锚点投影；历史记录显示时间/名称，管理员可重命名/删除。
7. Web 批量实验任务在进程内存中执行、无持久化/取消，服务重启后丢失；当前场景取 Web 启动配置；正式归档/长任务仍建议命令行。
