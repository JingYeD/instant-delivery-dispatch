# 给同伴的交接说明

**项目：同城即时配送智能派单系统（课程项目实践）**  
**交接人：谷承泽　　接收人：段景涵**  
**更新时间：2026-12-28　　当前分支：`main`　　功能基线提交：`fb17486`（本交接说明、README 链接与启动脚本兜底改动在紧随其后的交接提交中）**

> 当前状态：**可使用的半成品 MVP 已经完成、可本地运行、有真实浏览器验证**。先看本文件就能接手；详细日常操作见 [MVP使用说明](MVP使用说明.md)，全项目索引见 [README](README.md)。

---

## 1. 怎么跑起来

### 方式 A：普通安装（推荐给新电脑）

```powershell
cd dispatch
python -m pip install -e ".[dev]"
.\start-mvp.ps1
```

浏览器打开 **http://127.0.0.1:8000**。

### 方式 B：依赖装到本地 `.pydeps`（本机原开发环境采用的轻量方式）

```powershell
cd dispatch
python -m pip install --target .pydeps -r requirements.txt
.\start-mvp.ps1
```

`start-mvp.ps1` 会自动识别 `.pydeps`、`.venv` 或已正常安装的依赖。也可以直接双击 `start-mvp.cmd`。
`start-mvp.ps1 -Port 8010` 可换端口；停止时在终端按 `Ctrl+C`。

### 测试/命令行

```powershell
$env:PYTHONPATH = "$PWD\.pydeps;$PWD\src"   # 仅用 .pydeps 方式时需要；普通安装后不需要
python -m pytest -q
python -m dispatch experiment --config configs/experiment-smoke.yaml --out results/demo
python -m dispatch benchmark --out results/benchmarks/k8-single-batch.json
python -m dispatch repro --config configs/experiment-main.yaml --seeds 42
python -m dispatch web --port 8000
```

> 本机是 Windows + Python 3.13（代码按 ≥3.11 兼容写）；压缩包不含 `.pydeps`、`.venv`、`results/web_state` 等本机缓存/数据库，首次运行需按方式 A 或 B 安装依赖。

---

## 2. 已经完成什么（按功能）

### 2.1 核心领域与路网

- 订单、骑手、商家、路线停靠点与订单状态机；非法迁移拒绝并留事件记录
- 异质路网：60×60 默认、可配置 200×200；三档限速、单行线、时变拥堵快照；反图距离表可选 LRU 上限（`table_cache_size`，默认 0 不限；200×200 压测设 256 控制内存）
- A* 最短路（距离 + ETA）、启发式可采纳性、LRU 路径缓存、反图全源距离表缓存；支持自定义速度等级
- 五路独立随机流：订单到达、真实出餐、行程噪声、取消、环境（SHA-256 派生，同种子可复现）

### 2.2 派单决策

- 成本函数：Δ里程、Δ松弛度、Δ等餐、SLA 项；候选集内 min-max 归一化后加权，输出可解释分项
- 内层插入：穷举取送插入位置（k=1/2/3/4 对应 6/15/28/45），校验先取后送、容量、可达、时间窗
- 外层容量匹配：容量复制列 + 虚拟列 + 匈牙利算法
- 策略：S0 逐单成本贪心（基线的较强操作化口径，D-009）、S1 批量匹配+插入、S2 贪心+预测+SLA、S3 完整方案；S2/S3 已用**校准权重**
- **S0n：规划书字面口径的最近骑手贪心基线**（按取货点 ETA 最近、直接追加路线；代码 `NearestRiderGreedyStrategy`）
- **改派（K6，2026-12-28 新增，opt-in）**：`S2r/S3r` 在普通派单后，对“已派未取且取货未被锁定”的订单用同一策略重估；若策略选到其他骑手则 `ASSIGNED→PENDING→ASSIGNED`、`reassign_count+1`，原骑手释放容量、新骑手占用并出发。默认 `S0–S3` 不启用（K6 仍为 0，既有结果可复现）；验证配置 `configs/experiment-reassignment.yaml`

### 2.3 校准结论（重要，取代旧默认）

- 旧 v0.1 权重下 S2/S3 不如 S0（历史负结果，数据保留）
- 后来在探索 seeds 1001/1002 校准，在**全新 seeds 2001–2005** 一次验证通过：
  - 当前默认增强权重：`w_mileage=.30, w_slack=.30, w_waiting=0, w_sla=.40`（`CostPolicy.enhanced()`）；旧值保留为 `legacy_enhanced()`
  - 校准后 S2c（即当前默认 S2）K1=**0.996** vs S0 0.988，P95 **2137s** vs 2294s，5/5 种子改善；S3c 也显著改善但略逊 S2c
  - 空驶率小幅增加 0.012（0.109→0.121）
- 又补了字面最近骑手基线 S0n：K1 仅 **0.921**、P95 3025s、空驶率 0.302；S2c 相对它 K1 **+7.53pp**、P95 **−888s**，5/5 种子胜出
- 证据：`results/experiments/calibrated-validation-5seed/`、`results/experiments/nearest-baseline-validation-5seed/`；文档 `docs/04-测试/权重校准验证-v0.1.md`、`docs/04-测试/最近骑手基线验证-v0.1.md`
- 改派（K6）验证：`configs/experiment-reassignment.yaml`，seeds 2001–2005，S2/S2r/S3/S3r；结果 `results/experiments/reassignment-validation-5seed/`，文档 `docs/04-测试/改派验证-v0.1.md`（S3r−S3：P95 −69s、K1 +0.32pp、K6 0.054）

### 2.4 仿真、实验与指标

- 离散事件引擎：订单到达→派单→取送→送达/超时/取消；暂停/继续、事件回放、每次派单解释
- K1–K8 指标：准时率、P95、等餐、空驶、区域公平、改派、超时归因、单批耗时；原始计数
- 批量 runner：多种子 × 多策略、95% CI、配对效应分解、CSV/JSON/Markdown 导出；YAML 配置
- 已有历史实验：旧权重主消融 20 次、ε 扫描 60 次、K8 benchmark、K9 复现性；校准验证 20 次、基线验证 20 次
- 性能：初版千单/日 >180s 未完成 → 反图距离表优化后 S0 冷表约 28s、后续 3–15s；K8 16单/60骑手冷缓存 2026-12-28 复测全部 ≤0.249s（首次记录≤0.157s；目标 1.5s）
- 候选剪枝（E3，2026-12-28）：`PruningConfig` opt-in、默认关闭（K=8），批量实验入口断言剪枝关闭；60×60 压测平均相对遗憾 S1 0.23%/S3 0.59%，均 <2%
- 200×200 压测（2026-12-28）：单批 16单/60骑手冷决策 14.58s、热 0.48s、32 张距离表、峰值约 36.5MB；完整日（seed 2001、S3、`table_cache_size=256`、987 单）260.8s（另一次 223.4s），距离表保留 256 张/淘汰 2434 张，`cache_hit_rate` 99.71%，K1=0.591 仅压测记录；补充 S0 完整日 230.0s、K1=0.464（`scripts/run_pruning_benchmark.py`、`scripts/run_stress_200.py`、`scripts/run_stress_200_day.py`）
- 200×200 多种子/多策略完整日矩阵（2026-12-28）：3 seed（2001–2003）× 4 策略（S0–S3），每组合独立子进程测量进程峰值 RSS；峰值 233.3–234.5MB（基线约25MB），LRU 256 每次生效；墙钟均值 S0 280.1s、S1 269.7s、S2 239.6s、S3 234.8s（`scripts/run_stress_200_day_matrix.py`、`results/benchmarks/stress-200x200-day-matrix.json`、`results/experiments/stress-200x200-day-matrix/report.md`）

### 2.5 Web MVP（Vue 3 + Vite + Canvas / Leaflet）

- 页面打开自动跑同种子/ε 的 **S0–S3 四策略对比**
- 四张策略卡、单独运行、一键对比、改种子/ε 重跑；参数行可选“启用改派”（S2→S2r、S3→S3r）
- **前端已迁移 Vue 3 + Vite**：源码 `frontend/`，构建产物 `src/dispatch/web/static`；旧原生页面保留在 `/legacy`；`frontend/tests/App.spec.js` 有 Vitest/jsdom 组件测试
- 中文结论 + 4 张 KPI 大卡 + K1–K8 明细；对比表绿色标最优
- Canvas 轨迹回放（播放/暂停/上一帧/下一帧/速度/时间条/中文事件）
- 订单列表直接点击看派单理由（派给谁、得分、候选数、成本分项）
- **结果导出**：指标 CSV/JSON、回放 JSON、完整结果 JSON、当前订单理由 JSON、对比表 CSV
- **SQLite 历史运行记录**：`results/web_state/runs.sqlite3`，刷新/重启后仍在，可打开历史恢复指标/回放/理由
- **真实地图回放（2026-12-28 扩展）**：回放区切换 Leaflet + OpenStreetMap，显示当前帧骑手/订单与合成路网演示边界；需要浏览器访问 OSM 瓦片
- **业务后台（2026-12-28 扩展）**：本地登录（PBKDF2 + HttpOnly 会话 Cookie）、admin/dispatcher/customer 用户 CRUD、订单 CRUD；用户/会话/订单在 `results/web_state/business.sqlite3`；默认管理员 `admin / admin123`（环境变量可覆盖）
- **台账派单（2026-12-28 扩展）**：业务后台把 pending 订单替换为本次仿真订单流（S0–S3），运行后写回订单终态并打开结果；出餐时长按 `meal_prep_mean_s` 固定估算，不混合自动生成订单
- **Web 批量实验（2026-12-28 补齐）**：`BatchPanel` 可提交策略×seeds×ε 后台任务，轮询进度、展示均值±95%CI、下载 JSON/汇总 CSV；任务在内存、重启丢失、上限 200 次；当前场景取 Web 启动配置
- 自动浏览器验证记录：`results/screenshots/mvp_browser_smoke.json`（基础链路，JS 错误 0）；扩展功能 `mvp_features_smoke.json`（地图瓦片加载、登录、建用户、建订单、退出均通过）

### 2.6 质量与文档

- **86 Python tests passed + 3 Vue/Vitest 组件测试；覆盖率 87.67%；ruff / mypy --strict 通过**
- 已有文档：SRS/信息结构表/指标字典/用例模型、架构/接口契约/算法设计/仿真设计/Web API、测试报告、性能基线、实验分析、部署手册、结项报告/PPT（2026-12-28 已同步候选稿，见 `docs/`、`submission/`）
- 运行说明与截图：`MVP使用说明.md`、`results/screenshots/mvp_dashboard.png`

---

## 3. 还没完成什么（请勿当作已完成）

### 3.1 功能/算法

- **改派已实现且 Web 提供开关**（默认关闭，`S2r/S3r` 开启；K6 可 >0）；原 `S0–S3` 结果 K6 仍为 0，不要和改派结果混用
- **候选剪枝与遗憾率 E3 已实现（opt-in）**：`PruningConfig` 默认关闭，批量实验入口强制断言关闭；60×60 压测遗憾率通过（S1 0.23%/S3 0.59% 均值，最大 1.50%），原始数据见 `results/benchmarks/pruning-e3.json` 与性能基线报告
- **200×200 已完成单批 + 完整日多种子/多策略矩阵压测**：单批 14.58s；单 seed S3/S0 历史记录 260.8s/230.0s；2026-12-28 完成 3 seed（2001–2003）× 4 策略（S0–S3）矩阵，每个组合独立子进程用进程峰值 RSS 测量（不使用会明显拖慢的 tracemalloc），峰值 **233.3–234.5MB**（基线约25MB），LRU 256 每次生效；墙钟均值 S0 280.1s、S1 269.7s、S2 239.6s、S3 234.8s，详见 `results/benchmarks/stress-200x200-day-matrix.json` 与 `results/experiments/stress-200x200-day-matrix/report.md`
- 校准权重后的旧 seeds 42–46 的 60 次 ε 扫描已重跑（`results/experiments/epsilon-scan-calibrated-5seed/`；S2c/S3c，ε=0/0.1/0.2）：S2c 在三个 ε 下 K1 均高于 S0（约 +0.73~0.92pp），P95 降低约 160–185s，空驶率增加约 0.010–0.011；旧 `epsilon-scan-5seed/` 与旧 seeds 42–46 主实验仍是 v0.1 权重历史数据，不要与新结果混用
- K7 超时归因规则是暂定启发式；K10/K11 原规划书缺定义，尚未补全

### 3.2 Web / 工程

- 前端已迁移 **Vue 3 + Vite**；旧原生页面保留 `/legacy`。新版 Vue 页面已通过 Vite build、Vitest/jsdom、FastAPI 静态资源测试，并完成真实 Edge 无头 Playwright 端到端冒烟（`results/screenshots/mvp_browser_smoke_vue.json`，passed=true，JS 错误 0）
- 页面已有批量实验面板（多种子/多 ε/多策略、进度条、汇总与 CSV/JSON 下载），但任务只在进程内存、服务重启后丢失、无取消按钮；正式归档/长时间批量仍用命令行。单次运行/对比导出仍只覆盖当前单次 run
- 本地 SQLite 已拆分 `runs.sqlite3`（仿真历史）与 `business.sqlite3`（用户/会话/订单）；**PostgreSQL 未接**；登录、用户管理、订单 CRUD 已实现，但认证是 MVP 级别（无找回密码/验证码/限流/CSRF 专用令牌），仍是本地单进程，无并发/高可用保证
- Dockerfile / docker-compose / CI workflow 已有；GitHub Actions `ci` 已实际执行并通过（run 52291346299），含前端构建/测试、Python 检查、Docker build 与容器 `/api/health` + Vue 页面/JS 资源冒烟；本地无 Docker，因此未做本地镜像构建
- 没有正式火焰图 / 深度性能剖析

### 3.3 结项/过程

- 需求/设计还是 v0.1 草案，Q-001～Q-010 未确认，未双方评审签字冻结
- 4 次迭代纪要、评审记录、变更/风险/缺陷台账未正式补齐；测试计划/用例文档、正式用户手册未做；用户试用未做
- 两段视频（成果 3–5min、开发过程 5–8min）**未录制**
- **`submission/` 里的项目实践报告 docx/PDF、答辩 PPT 已于 2026-12-28 按 D-010 校准验证、S0n、校准 ε 扫描、200×200 矩阵、Vue、Docker/CI 及业务后台/台账派单/真实地图/批量实验重建；旧 v0.1 负结果作为过程证据保留；仍需最终审阅。**
- 最终按“学号-姓名”命名与提交包核对未做

---

## 4. 你接手后建议优先

1. 先按第 1 节跑起来，确认你能复现 `86 passed` 和浏览器页面（若有旧页面按 `Ctrl+F5`）
2. 若近期要面对老师：审阅已更新的结项报告/PPT，检查图表与讲稿一致（旧负结果作为校准过程保留）
3. 若要继续加功能，优先级建议：**用户试用/视频/会签材料** → 体验/流程完善（批量任务持久化/取消、报告同步）
4. 任何改动请开分支、跑 `pytest`、ruff/mypy；新增实验固定 seed，记录原始输出

---

## 5. 关键目录

- `src/dispatch/`：核心代码（domain/dispatch/simulation/experiment/web）
- `tests/unit/`：86 个测试
- `configs/`：实验场景 YAML（smoke/main/epsilon/reassignment/stress-200 系列）
- `scripts/`：校准验证、最近骑手基线验证、校准 ε 扫描、200×200 矩阵、图表/报告生成、Edge 浏览器冒烟（基础链路 + 扩展功能）
- `results/experiments/calibrated-validation-5seed/`：D-010 校准验证原始结果
- `results/experiments/nearest-baseline-validation-5seed/`：S0n 字面基线验证原始结果
- `results/experiments/epsilon-scan-calibrated-5seed/`：校准权重旧 seeds ε 扫描；`results/experiments/stress-200x200-day-matrix/`：200×200 矩阵
- `results/experiments/main-5seed-eps010/`、`epsilon-scan-5seed/`：**旧 v0.1 权重历史结果**
- `results/benchmarks/`、`results/reproducibility/`、`results/screenshots/`、`results/figures/`
- `docs/`：需求、设计、测试、过程、结项文档；`submission/`：已同步的候选报告/PPT
- `wip/weight-calibration` 分支是早期探索，已由 `main` 的校准提交吸收，可忽略

有任何不清楚的先看 `README.md` / `MVP使用说明.md`，或者直接问我。
