# 结项提交包 · 同城即时配送智能派单系统 v1.0

日期：2026-12-25（2026-12-30 更新视频交付）　　状态：结项材料 v1.0（评审类材料已手写签名确认；两段视频已录制并核验；最终提交包待生成）

> 2026-12-28 同步：项目实践报告已按 D-010 校准验证、S0n 最近骑手基线、旧 seeds 校准 ε 扫描、200×200 多种子/多策略矩阵与峰值内存、Vue 3 + Vite、Docker/CI 实测、用户管理/订单 CRUD/台账派单/真实地图/Web 批量实验扩展及最新测试计数重建；旧 v0.1 负结果保留为过程证据。
> 2026-12-29：项目实践报告改用正式封面并扩写，新增需求流程、存储/接口、前端交互、实现细节、实验设计、复现命令、术语表和界面截图；Word/PDF 已同步更新。当前代码与最新结论以 [根 README](../README.md)、[分工文件](../分工文件.md)、[使用说明](../使用说明.md)、`docs/04-测试/` 和性能基线报告为准。
> 2026-12-29 第二轮修订：按《项目规划书》表 17/19 补回团队分工与个人交付物，新增第 4.5 节“工程管理过程与证据”、第 4.6 节“团队分工与个人交付物”；重写过程与迭代说明，更新当前 GitHub main 提交历史；修正改派/需求文档状态表述，移除答辩必做表述（当前课程不要求答辩）；更新复现命令避免覆盖旧 v0.1 历史结果；报告加入自动目录、Word 标题样式并禁止表格行跨页拆分。
> 2026-12-29 续修：按成员决定从项目规划书副本与项目实践报告中移除独立性能剖析交付物相关表述，相关计划/风险/任务/核对清单已同步清理，并记入变更记录 CHG-009（已由双方于 2026-12-27 手写签名确认）。
> 2026-12-29 合并 GitHub 最新 main：并入 Windows 桌面版 `dispatch.exe`（pywebview/WebView2 + PyInstaller）、移除 `start.cmd`/`start.ps1` 与 Gitea 配置、移除原答辩 PPT/讲稿等变更；保留本地的团队分工、工程管理材料、目录文档和报告修订，并记入 CHG-010（已由双方于 2026-12-27 手写签名确认）。
> 2026-12-30：两段课程视频已录制并核验，见[成果运行视频](05-演示材料/成果运行视频.mp4)（1 分 36 秒）与[开发过程视频](05-演示材料/开发过程视频.mp4)（2 分 51 秒），均为 1920×1080 mp4，无音轨、底部叠加中文字幕。最终“学号-姓名”提交包与干净环境复验仍待完成。
>
> 评审确认：需求评审（2026-11-08）、设计评审（2026-11-15）、交叉代码评审（2026-11-29）、迭代/变更/风险/缺陷/测试计划/里程碑等过程材料与分工文件已按规划节点由谷承泽、段景涵以手写签名确认；两段课程视频已于 2026-12-30 完成并核验；最终提交包仍待完成。

## 正式文档（可编辑源 + PDF 预览）

- [项目实践报告 · Word](项目实践报告-同城即时配送智能派单系统-v1.0.docx) / [PDF](项目实践报告-同城即时配送智能派单系统-v1.0.pdf)
- [系统使用说明](../使用说明.md) · [项目分工与维护说明](../分工文件.md)

> 2026-12-29：原结项答辩 PPT/PDF 与讲稿已从提交包移除；当前课程不要求答辩，不再作为交付物重新制作。

## 演示视频

- [成果运行视频](05-演示材料/成果运行视频.mp4)：1 分 36 秒，1920×1080，真实界面录制（策略对比、回放解释、历史导出、业务后台、批量实验），含 6 个章节标记；无音轨，底部叠加中文字幕。
- [开发过程视频](05-演示材料/开发过程视频.mp4)：2 分 51 秒，1920×1080，8 页图文讲解（方法与设计、架构、四迭代、D-010 修正、质量门禁、工程治理、交付）；无音轨，底部叠加中文字幕。

> 录制与核验日期：2026-12-30。两段视频位于 `submission/05-演示材料/`，已按成员要求移除旁白音轨并改为底部中文字幕；最终打包时随报告、源码、原始数据与过程材料一并提交。

## 需求与设计

- [SRS](../docs/02-需求/SRS-v0.1.md) · [信息结构表](../docs/02-需求/信息结构表-v0.1.md) · [指标字典](../docs/02-需求/指标字典-v0.1.md)
- [用例模型](../docs/02-需求/用例模型.puml) · [需求跟踪矩阵](../docs/02-需求/需求跟踪矩阵.md)
- [领域模型与架构](../docs/03-设计/领域模型与架构-v0.1.md) · [接口数据契约](../docs/03-设计/接口数据契约-v0.1.md) · [算法设计](../docs/03-设计/算法设计-v0.1.md)
- [仿真与场景设计](../docs/03-设计/仿真与场景设计-v0.1.md) · [Web与API实现](../docs/03-设计/Web与API实现-v0.1.md)

## 工程管理与过程材料（按规划节点手写签名确认）

- [过程材料索引](../docs/05-过程/README.md)：需求与设计评审记录、迭代纪要与评审记录、变更记录表、风险登记册、缺陷台账、里程碑检查单、最终提交核对清单
- [测试计划 v1.0](../docs/04-测试/测试计划-v1.0.md)
- 手写签名图片：[谷承泽-签名.png](../docs/05-过程/签名/谷承泽-签名.png)、[段景涵-签名.png](../docs/05-过程/签名/段景涵-签名.png)
- 上述评审类材料已由两位成员按规划节点以手写签名确认；两人小组以日常交流方式确认，未单独召开正式会议；最终提交核对清单中的最终“学号-姓名”打包与干净环境复验仍待完成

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
- Windows EXE（推荐启动方式）：根目录 `dispatch.exe` 为独立应用窗口版；构建入口 `scripts/exe_entry.py`，构建脚本 `scripts/build_exe.ps1`；`python -m dispatch web` 与 Docker 浏览器启动方式保留，根目录 `start.cmd`/`start.ps1` 已于 2026-12-29 移除。
- CI：[GitHub workflow](../.github/workflows/ci.yml)（仓库仅托管 GitHub，Gitea 配置已于 2026-12-29 移除）
- 常用命令（在仓库根目录运行；本机依赖在 `.pydeps/`，见根 README）：

```powershell
$env:PYTHONPATH = "$PWD\.pydeps;$PWD\src"
python scripts/run_calibrated_validation.py
python scripts/run_calibrated_epsilon_scan.py
python -m dispatch experiment --config configs/experiment-main.yaml --out results/experiments/repro-d010
python -m dispatch repro --config configs/experiment-main.yaml --seeds 42
python -m dispatch benchmark
python -m dispatch web --port 8000
```

> 旧 v0.1 历史结果位于 `results/experiments/{main-5seed-eps010,epsilon-scan-5seed}/`，不要用当前 D-010 默认配置覆盖；旧权重复现见[实验分析 v0.1](../docs/04-测试/实验分析-v0.1.md)。
