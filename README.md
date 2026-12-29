# 同城即时配送智能派单系统（dispatch）

面向异质路网的在线派单与仿真实验平台，按《项目规划书 v1.0》的“Scrum 裁剪 + 规格驱动”推进。

**系统版本：V1.0（核心派单/仿真 + Web 调度台 + 业务后台 + Docker 部署）。**

> 项目成员与职责见 [分工文件](分工文件.md)；使用方式见 [使用说明](使用说明.md)，项目索引见本 README。

## 立即使用

本机双击根目录的 `dispatch.exe`，以独立应用窗口启动调度台（推荐方式，无需本机安装 Python）；换端口用 `.\dispatch.exe --port 8010`。也可用 `python -m dispatch web --port 8000` 或 Docker 在浏览器打开 **http://127.0.0.1:8000**（需本机装有 Python 3.12 与依赖；如果 `python` 指向 WindowsApps 占位程序或命令不可用，请改用真实解释器或 Docker）。

> 如果双击 `dispatch.exe` 弹出 `Could not create temporary directory!`，这是 PyInstaller 单文件程序无法在系统临时目录中解压自身。请改为双击根目录的 `run-dispatch.cmd`：它会把临时目录改到项目内已忽略的 `.tmp-desktop-run`，再启动同一个桌面版程序。浏览器方式不受此问题影响。

- 打开后自动用同种子/ε 跑一次 **S0–S3 四策略对比**；
- 四张策略卡点选 → 蓝色“运行选中的策略”；改种子/ε 后“运行 S0–S3 对比”重跑；
- 中文结论 + 4 张大号指标卡 + 可展开 K1–K8 明细；对比表绿色标最优；
- Canvas 轨迹回放（显示当前 run/策略/种子/ε）+ 点订单列表直接看成本分解/派单解释；
- 结果导出：指标 CSV/JSON、回放 JSON、完整结果 JSON、当前订单理由 JSON、对比表 CSV；文件由应用窗口或浏览器下载到默认下载目录（通常为本机 Downloads），不在项目 `results/` 目录；
- **真实地图**：轨迹回放区可切换 **真实地图（OpenStreetMap）**，显示当前帧骑手/订单标记与合成路网演示锚点；
- **业务后台**：默认管理员 `admin / admin123`，登录后可做**用户管理、订单 CRUD**（SQLite `results/web_state/business.sqlite3`，gitignore）；
- **订单台账派单**：业务后台把 pending 订单作为仿真订单流运行（S0–S3），自动打开结果并回填订单状态；
- **批量实验面板**：页面底部可选策略、输入多个 seeds/ε，后台线程运行并轮询进度，完成后展示均值±95%CI，可下载 JSON/汇总 CSV；
- **历史运行记录**：存本机 SQLite（`results/web_state/runs.sqlite3`，gitignore），显示运行时间、名称、策略、种子与 ε；刷新/重启仍在，可“打开结果”；管理员登录后可重命名或删除记录。

详细步骤与截图见 [使用说明](使用说明.md)。本机依赖在 `.pydeps/`（gitignore）；
普通环境可 `python -m pip install -e ".[dev]"` 或 `python -m pip install --target .pydeps -r requirements.txt`。

**重新打包 dispatch.exe**（exe 用 pywebview/WebView2 显示同一套 Vue 调度台，打包入口 `scripts/exe_entry.py`）：先构建前端静态资源，并安装 PyInstaller 与 pywebview（`.[exe]` 已包含）：

```powershell
cd frontend
pnpm install --frozen-lockfile
pnpm build
cd ..
python -m pip install -e ".[exe]"
.\scripts\build_exe.ps1
```

构建脚本支持 `-RebuildFrontend` 在打包前重新构建前端；若要用本机特定 Python 解析器，可显式传入 `-Python "C:\path\to\python.exe"`。构建输出为根目录的 `dispatch.exe`，运行历史保存在 exe 同目录的 `results\web_state`，目录不可写时回退到 `%LOCALAPPDATA%\dispatch\results\web_state`。

exe 依赖 Windows WebView2 Runtime（Windows 11 通常已自带）和 **.NET Desktop Runtime 8 或更高版本**；PyInstaller 只用于生成 exe，不是运行期依赖；exe 仅适用于 Windows。原 `start.cmd`/`start.ps1` 启动脚本已于 2026-12-29 移除。

## 功能清单

- 核心：领域模型/状态机、异质路网（60×60 可配 200×200、限速/单行/拥堵快照、A*+反图距离表、可选 LRU 距离表缓存上限）、成本/穷举插入/容量匹配（容量复制+虚拟列+匈牙利）、S0–S3 以及启用改派的 S2r/S3r、可选候选剪枝（默认关闭）、五路随机流离散事件仿真、暂停继续/回放、K1–K8、批量实验 runner/CLI、K8 benchmark、K9 复现性。
- Web：FastAPI API + **Vue 3 + Vite** 调度台（`frontend/` 构建到 `src/dispatch/web/static`）；旧原生 HTML/JS 页面保留在 `/legacy`；SQLite 历史持久化（运行时间/名称、管理员重命名/删除）；导出接口；参数行可选启用改派（S2→S2r、S3→S3r），K6 可在指标明细中查看；**真实地图（Leaflet + OSM）**；**业务后台**含登录（PBKDF2 + 会话 Cookie）、用户管理（admin/dispatcher/customer）、订单 CRUD 与 **pending 派单**（本地 SQLite）；**批量实验面板**支持当前配置下的多种子/多 ε/多策略后台运行与导出（任务保存在进程内存）。
- 质量：**87 Python tests passed** + **3 个 Vue/Vitest 组件测试**，整体覆盖率 **87.54%**（门槛70%；核心算法多数 89–97%），ruff/mypy 通过；**Vue 新版已通过真实 Edge 无头浏览器端到端冒烟**（`results/screenshots/browser_smoke_vue.json`，passed=true，JS 错误 0），扩展功能冒烟见 `results/screenshots/features_smoke.json`（含历史重命名/删除）。
- **算法结论（2026-12-28 更新，D-010）**：旧 v0.1 权重下 S2/S3 不如 S0（历史负结果）；经 seeds 1001/1002 探索、**全新验证 seeds 2001–2005** 独立验证，校准权重
  `w_mileage=.30, w_slack=.30, w_waiting=0, w_sla=.40` 显著优于 S0。**已提升为当前 S2/S3 默认 `CostPolicy.enhanced()`**，旧权重保留为 `legacy_enhanced()` / 历史报告。

主验证结果（`results/experiments/calibrated-validation-5seed/`，5 seed，均值±95% CI）：

| 策略 | K1 准时率 | K2 P95(s) | K4 空驶率 | 超时单 |
|---|---:|---:|---:|---:|
| S0 | .988±.005 | 2294±64 | .109±.007 | 12.0 |
| S1 | .984±.006 | 2290±93 | .111±.004 | 16.2 |
| **S2c** 贪心+校准预测/SLA | **.996±.003** | **2137±91** | .121±.004 | **3.6** |
| S3c 批量匹配+校准预测/SLA | .994±.004 | 2169±77 | .121±.004 | 5.8 |

S2c−S0：K1 **+0.83pp**（95%CI +0.36,+1.30）、P95 **−157.5s**、平均送达 −77s、超时单 −8.4；空驶率小幅 +0.012。
5/5 验证种子 S2c、S3c 均高于 S0；校准后 S2c 略好于 S3c。详见 [权重校准验证](docs/04-测试/权重校准验证-v0.1.md)。

**按 D-010 权重重跑 ε 扫描（2026-12-28）**：同一场景、seeds 42–46、ε∈{0,0.1,0.2}，共 60 次（`scripts/run_calibrated_epsilon_scan.py`）。S2c 的 K1 在三个 ε 下均高于 S0（约 +0.73~0.92pp，95%CI 均不跨 0；均值 0.996–0.998），P95 降低约 160–185s；空驶率增加约 0.010–0.011。S3c 的 K1 提升较小且 95%CI 跨 0；S2c 相对 S3c 的 K1 更高。旧 `results/experiments/epsilon-scan-5seed/` 仍是 v0.1 权重历史结果。详见 `results/experiments/epsilon-scan-calibrated-5seed/report.md`。

**规划书字面基线 S0n（最近骑手追加式）也补上了**（`NearestRiderGreedyStrategy`，仅基础信息）：
同样 seeds 2001–2005 上 K1 仅 0.921±0.018、P95 3025±203s、空驶率 0.302±0.014；S2c 相对它 K1 **+7.53pp**、P95 **−888s**（5/5 种子胜出）。
S0n 只作为实验对照注册在 `DEFAULT_REGISTRY`，不占调度台的四张策略卡；原成本贪心 S0 保留。详见
[最近骑手基线验证](docs/04-测试/最近骑手基线验证-v0.1.md)（`results/experiments/nearest-baseline-validation-5seed/`）。

**改派（K6，2026-12-28，opt-in）**：新增 `S2r`/`S3r`，在普通派单后对“已派未取且取货未锁定”的订单按同一策略重估，策略选到其他骑手则改派；
默认 `S0–S3` 不启用（K6 仍为 0）。全新验证 seeds 2001–2005（`results/experiments/reassignment-validation-5seed/`）：
S3r 相对 S3 的 P95 **−69.2s**（95%CI −106.1,−32.3）、K1 +0.32pp（CI −0.01,+0.65）、K6 0.054；
S2r 相对 S2 的 K1 +0.06pp、P95 −21.0s（CI 跨 0）、K6 0.031。详见
[改派验证](docs/04-测试/改派验证-v0.1.md)；Web 页面参数行已提供“启用改派”开关。

**候选剪枝（E3）与 200×200 压测（2026-12-28）**：候选剪枝为 opt-in（`PruningConfig`，默认关闭；按增量里程保留前 8 个插入位置），
`run_experiment` 入口强制断言消融实验未开启剪枝（AC-10-2）。60×60、5 seeds、每骑手 2 张既有单的压测上，候选数 900→480；
平均相对遗憾 S1 0.23% / S3 0.59%，最大 0.56% / 1.50%，均 <2%（`results/benchmarks/pruning-e3.json`）。
200×200、16 单/60 骑手单批冷决策 **14.58s**、热决策 0.48s、32 张距离表、峰值约 36.5MB（`results/benchmarks/stress-200x200.json`）。
新增距离表 LRU 上限 `table_cache_size`（默认 0 不限）；200×200 完整日（seed 2001、S3、上限 256，987 单）实测 **260.8s**（另一次记录 223.4s），缓存淘汰 2434 次，`cache_hit_rate` 99.71%，K1=0.591 仅作压测记录（网络跨度为 24km，不与 60×60 业务结果比较）；补充 S0 完整日 230.0s、K1=0.464。原始数据 `results/benchmarks/stress-200x200-day.json` 与 `results/experiments/stress-200x200-day/`、`stress-200x200-day-s0/`。详见 [性能基线报告 E3](docs/04-测试/性能基线报告-v0.1.md)。

**200×200 多种子/多策略矩阵（2026-12-28）**：3 seed（2001–2003）× 4 策略（S0–S3）完整日，每组独立进程测量进程峰值工作集 RSS（基线约 25MB）：峰值 **233.3–234.5MB**（增量约 208.3–209.8MB），LRU 256 每次生效；墙钟均值 S0 280.1s、S1 269.7s、S2 239.6s、S3 234.8s。K1/P95 仅作压测记录。原始数据 `results/benchmarks/stress-200x200-day-matrix.json`，逐次/汇总见 `results/experiments/stress-200x200-day-matrix/report.md`。

**历史 v0.1 结果**（旧权重，保留原始数据但不再是当前默认）：`results/experiments/main-5seed-eps010/`、`epsilon-scan-5seed/`；
分析见 [实验分析 v0.1](docs/04-测试/实验分析-v0.1.md)（顶部有 D-010 更新说明）。

## 常用命令（在仓库根目录，PowerShell）

```powershell
$env:PYTHONPATH = "$PWD\.pydeps;$PWD\src"; $env:PYTHONUTF8 = "1"
.\dispatch.exe                                # 推荐：桌面版调度台（无需本机 Python）
python -m dispatch web --port 8000            # 浏览器方式（需本机 Python 3.12 与依赖）
python -m pytest -q                               # 87 tests
python -m dispatch experiment --config configs/experiment-smoke.yaml --out results/demo   # 冒烟 8 次运行 <1s
python -m dispatch benchmark --out results/benchmarks/k8-single-batch.json                # K8 16单/60骑手
python -m dispatch repro --config configs/experiment-main.yaml --seeds 42                # K9 同种子复跑一致
python -m dispatch experiment --config configs/experiment-reassignment.yaml --out results/experiments/reassignment-validation-5seed  # 改派 S2/S2r/S3/S3r 对照
python scripts/run_pruning_benchmark.py         # E3 候选剪枝遗憾率（60×60，5 seed）
python scripts/run_stress_200.py                # 200×200 单批压测记录
python scripts/run_stress_200_day.py --no-memory # 200×200 完整日单次压测（约 4 分钟）
python scripts/run_stress_200_day_matrix.py      # 200×200 3 seed × 4 策略完整日矩阵（约 50 分钟）
python scripts/run_calibrated_epsilon_scan.py    # 按 D-010 权重跑 seeds 42–46 的 60 次 ε 扫描

# Vue 3 + Vite 前端
cd frontend
pnpm install
pnpm build        # 输出到 ../src/dispatch/web/static
pnpm test         # Vitest 组件测试
```

> 浏览器端到端冒烟需额外安装 `playwright`（`python -m pip install -e ".[e2e]"`）并使用本机 Edge；Vue 新版基础冒烟见 `results/screenshots/browser_smoke_vue.json`，扩展功能冒烟用 `python scripts/smoke_features_playwright.py --url http://127.0.0.1:8000`（结果见 `features_smoke.json`）。
> 真实地图瓦片来自 OpenStreetMap，需要浏览器能访问外网；合成路网按固定演示锚点（上海）投影，不是真实城市路网。
> 台账派单只运行选中的 pending 订单：系统用台账订单替换自动生成的订单流，出餐时长按配置 `meal_prep_mean_s` 固定估算；未混合两批订单。
> Web 批量实验任务在进程内后台线程运行，结果只在内存，服务重启后丢失；批量上限 200 次；正式归档/长时间批量仍建议命令行 `python -m dispatch experiment`。
> 业务后台默认管理员为 `admin / admin123`，可用环境变量 `DISPATCH_ADMIN_USERNAME`、`DISPATCH_ADMIN_PASSWORD` 覆盖；这是本地单机版的简单会话认证，不是生产级安全实现。
> 图表与 Word 报告重建需安装 `.[docs]`（`matplotlib`/`python-docx`）；本机可把 `MPLCONFIGDIR` 指向可写目录。
> `experiment-main.yaml` 使用当前（D-010）默认权重；旧 v0.1 报告需用 `CostPolicy.legacy_enhanced()` 才可复现。
> 最近校准验证使用独立脚本 `scripts/run_calibrated_validation.py`（S2c/S3c 命名）。
> `DISPATCH_WEB_CONFIG` 可切换 Web 配置；`DISPATCH_WEB_DATA_DIR` 可改历史 SQLite 目录。

## 文档索引

- 需求（v1.0 归档，内容于 2026-11-08 评审确认）：[SRS](docs/02-需求/SRS-v1.0.md)、[信息结构表](docs/02-需求/信息结构表-v1.0.md)、[指标字典](docs/02-需求/指标字典-v1.0.md)、[用例模型](docs/02-需求/用例模型.puml)、[需求跟踪矩阵](docs/02-需求/需求跟踪矩阵.md)
- 设计（v1.0 归档，内容于 2026-11-15 评审确认）：[领域模型与架构](docs/03-设计/领域模型与架构-v1.0.md)、[接口数据契约](docs/03-设计/接口数据契约-v1.0.md)、[算法设计（含 D-010 更新）](docs/03-设计/算法设计-v1.0.md)、[仿真与场景设计](docs/03-设计/仿真与场景设计-v1.0.md)、[Web与API实现](docs/03-设计/Web与API实现-v1.0.md)、[openapi.json](docs/03-设计/openapi.json)
- 测试与实验：[测试计划 v1.0（已评审确认）](docs/04-测试/测试计划-v1.0.md)、[测试报告](docs/04-测试/测试报告-v0.1.md)、[性能基线报告](docs/04-测试/性能基线报告-v0.1.md)、[权重校准验证](docs/04-测试/权重校准验证-v0.1.md)、[改派验证](docs/04-测试/改派验证-v0.1.md)、[实验分析（旧权重历史）](docs/04-测试/实验分析-v0.1.md)、`results/`
- 工程管理（按规划节点 2026-10-26～2026-12-27 由双方手写签名确认）：[过程材料索引](docs/05-过程/README.md)（含[需求与设计评审记录](docs/05-过程/需求与设计评审记录-v1.0.md)、[迭代纪要](docs/05-过程/迭代纪要-v1.0.md)、[迭代评审记录](docs/05-过程/迭代评审记录-v1.0.md)、[变更记录表](docs/05-过程/变更记录表-v1.0.md)、[风险登记册](docs/05-过程/风险登记册-v1.0.md)、[缺陷台账](docs/05-过程/缺陷台账-v1.0.md)、[里程碑检查单](docs/05-过程/里程碑检查单-v1.0.md)、[最终提交核对清单](docs/05-过程/最终提交核对清单-v1.0.md)）
- 过程/提交：[部署手册](docs/05-过程/部署手册-v0.1.md)、[分工文件](分工文件.md)、[提交包索引](submission/README.md)（含报告 docx/pdf；原答辩 PPT/PDF 与讲稿已于 2026-12-29 移除，当前课程不要求答辩）
- 演示视频：[成果运行视频](submission/05-演示材料/成果运行视频.mp4)（1 分 36 秒）与[开发过程视频](submission/05-演示材料/开发过程视频.mp4)（2 分 51 秒），均为 1080p mp4，无音轨、底部叠加中文字幕（2026-12-30 录制并核验）
- 计划与台账：[项目规划书](docs/01-规划/项目规划书-v1.0.docx)、[任务台账](docs/05-过程/任务台账.md)、[需求评审问题清单](docs/05-过程/需求评审问题清单.md)、[W1 冻结清单](docs/05-过程/W1冻结清单.md)
- 最终提交：已按课程要求生成“2024302111388-谷承泽-2024302111394-段景涵”目录及同名压缩包（2026-12-30；清单见[最终提交核对清单](docs/05-过程/最终提交核对清单-v1.0.md)）
- 项目目录：[项目目录 v1.0](docs/项目目录-v1.0.md)（仓库实际结构、文件说明和最终提交目录）

## 仓库结构

```text
dispatch/
├── docs/01-规划 ~ 06-结项     需求、设计、测试、过程、结项材料
├── src/dispatch/
│   ├── domain/                 models, network(A*/反图距离表)
│   ├── dispatch/               cost, insertion, matching, strategies
│   ├── simulation/             rng, scenario, engine, result, replay
│   ├── experiment/             metrics, runner, config, benchmark, calibrated, pruning, stress
│   └── web/                    app(FastAPI), store(SQLite runs), business(SQLite users/orders), batch(内存任务), static
├── frontend/                   Vue 3 + Vite 调度台（构建到 src/dispatch/web/static）
├── tests/unit/                 87 Python tests
├── configs/                    experiment-{main,epsilon,smoke,reassignment,stress-200,stress-200-s0,stress-200-matrix}.yaml
├── scripts/                    生成图/报告、校准验证、改派/剪枝/200×200 压测（含矩阵 RSS）、浏览器 smoke、exe 打包
├── results/                    实验/benchmark/截图/图（web_state SQLite 被 gitignore）
├── submission/                 结项材料（v1.0；已按 D-010 与扩展功能重建）
├── dispatch.exe            桌面版单文件程序（推荐启动方式）
└── pyproject.toml / README.md
```

## Docker 运行

仓库提供 `Dockerfile`、`docker-compose.yml` 与 CI 的 Docker 构建/容器冒烟。

本地使用 Docker Desktop（Windows）或 WSL2 中的 Docker Engine：

```powershell
cd frontend
pnpm install --frozen-lockfile
pnpm build
cd ..
docker compose build
docker compose up -d
# 打开 http://127.0.0.1:8000；停止：docker compose down
```

- 镜像包含后端、配置与已构建的 Vue 静态资源；修改前端后需先重新 `pnpm build` 再构建镜像。
- 如果 Docker 安装在 WSL2 中，请在 WSL 内执行上述命令，项目路径对应 `/mnt/c/...`。
- 当前 WSL2 内的 Docker Engine 已实测本地构建并运行；GitHub Actions 也会在每次推送时构建镜像并执行容器 `/api/health` 与 Vue 资源冒烟。
- WSL2 内 Docker 如需通过 Windows 代理访问镜像/依赖源，应配置 Docker daemon 与构建代理；代理地址可能随 WSL 网关变化。
- 容器内运行历史与业务数据库位于 `/app/results/web_state`；需要跨容器持久化时，可将该路径挂载到卷。
