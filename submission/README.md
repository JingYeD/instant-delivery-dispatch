# 结项提交包 · 同城即时配送智能派单系统 v1.0

日期：2026-12-25（2026-12-29 扩展详细版）　　状态：结项材料 v1.0

> 2026-12-28 同步：项目实践报告/答辩 PPT 已按 D-010 校准验证、S0n 最近骑手基线、旧 seeds 校准 ε 扫描、200×200 多种子/多策略矩阵与峰值内存、Vue 3 + Vite、Docker/CI 实测、用户管理/订单 CRUD/台账派单/真实地图/Web 批量实验扩展及最新测试计数重建；旧 v0.1 负结果保留为过程证据。
> 2026-12-29：项目实践报告改用正式封面并扩写，新增需求流程、存储/接口、前端交互、实现细节、实验设计、复现命令、术语表和界面截图；Word/PDF 已同步更新。当前代码与最新结论以 [根 README](../README.md)、[分工文件](../分工文件.md)、[使用说明](../使用说明.md)、`docs/04-测试/` 和性能基线报告为准。

## 正式文档（可编辑源 + PDF 预览）

- [项目实践报告 · Word](项目实践报告-同城即时配送智能派单系统-v1.0.docx) / [PDF](项目实践报告-同城即时配送智能派单系统-v1.0.pdf)
- [结项答辩 PPT](项目结项答辩-同城即时配送智能派单系统-v1.0.pptx) / [PDF](项目结项答辩-同城即时配送智能派单系统-v1.0.pdf)
- [答辩讲稿（5分钟）](../docs/06-结项/答辩讲稿-v1.0.md)
- [系统使用说明](../使用说明.md) · [项目分工与维护说明](../分工文件.md)

## 需求与设计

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
- Docker：当前环境 WSL2 Docker Engine 已本地构建并启动验证，GitHub Actions 也通过 Docker build 与容器冒烟；构建与运行命令见根 [README](../README.md) 和 [使用说明](../使用说明.md)。
- Windows EXE：已提供 `scripts/build_exe.ps1`、`scripts/exe_entry.py`、`scripts/build_desktop_exe.ps1` 和 `scripts/desktop_entry.py`；本机生成 `dist\dispatch-web.exe`（浏览器模式）和 `dist\dispatch-desktop.exe`（独立应用窗口），原 `start.ps1` 与 Docker 方式保留。
- CI：[Gitea workflow](../.gitea/workflows/ci.yml) · [GitHub workflow](../.github/workflows/ci.yml)
- 常用命令（在仓库根目录运行；本机依赖在 `.pydeps/`，见根 README）：

```powershell
$env:PYTHONPATH = "$PWD\.pydeps;$PWD\src"
python -m dispatch experiment --config configs/experiment-main.yaml --out results/experiments/main-5seed-eps010
python -m dispatch repro --config configs/experiment-main.yaml --seeds 42
python -m dispatch benchmark
python -m dispatch web --port 8000
```
