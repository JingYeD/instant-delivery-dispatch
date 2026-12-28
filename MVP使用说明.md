# MVP 使用说明（可交互半成品）

**当前目标：先交付一个能在本地打开、点击运行、看到结果的半成品；完整结项材料与高级功能后置。**

> 2026-12-28 扩展：补上 **用户管理（登录/角色/用户 CRUD）**、**订单 CRUD**、**真实地图（Leaflet + OpenStreetMap）**；默认管理员 `admin / admin123`（可用环境变量覆盖）。

![MVP 调度台实际运行截图](results/screenshots/mvp_dashboard.png)

![真实地图回放：OpenStreetMap 底图 + 当前帧骑手/订单](results/screenshots/mvp_real_map.png)

![业务后台：用户管理 / 订单 CRUD](results/screenshots/mvp_admin_panel.png)

## 怎么用（本机已装依赖时）

1. 双击 `start-mvp.cmd`，或在本目录 PowerShell 运行：

   ```powershell
   .\start-mvp.ps1
   # 端口冲突时：.\start-mvp.ps1 -Port 8010
   ```

2. 浏览器打开 **http://127.0.0.1:8000**（脚本会打印地址）。
3. **页面打开后会自动用同一种子 101、ε=0.10 跑一次 S0–S3 四策略对比**，马上显示指标、对比表和 S3 的回放/理由；不用先点任何按钮。
4. 页面从上到下：
   - **① 选择策略**：四张大卡片（S0 逐单贪心 / S1 批量匹配 / S2 贪心+预测 / S3 匹配+预测），点一张卡选中，然后点蓝色 **“运行选中的策略”**；
   - 改种子或 ε 后，点橙色 **“一键对比 S0–S3”** 会用同一种子、同一 ε 依次重跑四个策略；
   - 勾选参数行的 **“启用改派（S2→S2r / S3→S3r）”** 后，S2/S3 会以启用改派的变体运行，一键对比变为 S0/S1/S2r/S3r，指标明细的 K6 可看到被改派次数；取消勾选恢复原 S0–S3；
   - **② 看结果**：中文结论一行 + 四个大数（准时率、P95 送达、空驶率、平均等餐）；展开下面可看 K1–K8 全部明细、超时归因、交付/取消/未完成；
   - **③ 策略对比**：表格中绿色=该列最好；每行右侧 **“看回放 / 理由”** 可切换当前要看哪个策略；
   - **④ 轨迹回放 & 派单理由**：Canvas 画路网、取/送点、骑手；可拖动时间条、上一帧/下一帧、播放/暂停、选速度；右侧 **订单追踪列表直接点订单**，显示这一单派给谁、总分、比较了多少候选，以及 Δ里程 / Δ松弛度 / Δ等餐 / SLA 惩罚四项成本分解。回放区上方可切换 **真实地图（OpenStreetMap）**，看到当前帧骑手/订单在真实底图上的投影（需要浏览器可访问 OSM 瓦片）；
   - **导出**：结果区下方按钮可导出当前运行的指标 CSV/JSON、回放 JSON、完整结果 JSON、当前订单理由 JSON，以及当前四策略对比表 CSV；
   - **历史运行记录**：每次运行自动存入本机 SQLite（`results/web_state/runs.sqlite3`，gitignore）；刷新页面或重启服务后仍在，点“打开结果”可恢复指标、回放和理由；
   - **⑤ 业务后台**：默认管理员 `admin / admin123` 登录后进入“用户管理 / 订单 CRUD”。admin 可管理用户（admin/dispatcher/customer）与订单，dispatcher 可管理订单；customer 账号作为订单客户。用户、会话、订单写入 `results/web_state/business.sqlite3`（gitignore）；
   - **默认管理员**：首次启动自动创建；可用 `DISPATCH_ADMIN_USERNAME`、`DISPATCH_ADMIN_PASSWORD` 覆盖。订单 CRUD 的最小取/送节点范围是当前 Web 配置路网（默认 smoke 的 12×12 路网，合法节点 0–143）。
5. 停止服务：回到启动终端按 `Ctrl+C`。

首次干净环境安装依赖（任选其一）：

```powershell
python -m pip install -e ".[dev]"                       # 标准开发安装
python -m pip install --target .pydeps -r requirements.txt  # 或本机使用的本地依赖目录
```

## 这个半成品已经能做什么

- 页面打开自动演示四策略对比，点卡片切换策略、点一次即运行；改种子/ε 可重跑；
- 实际跑一轮**完整离散事件仿真**（不是写死结果）：订单到达→派单→取送→送达/超时/取消；
- 用中文看关键指标与结论，不用先懂 K1–K8 编号；
- 轨迹回放与订单直接点击解释（不再手输订单号）；
- 可选启用改派（S2r/S3r）：对已派未取订单按同一策略重估，K6 统计平均改派次数；
- 指标/回放/解释导出按钮 + SQLite 持久化历史记录；
- **真实地图回放**：OSM 底图 + 当前帧骑手/订单标记 + 合成路网展示边界（演示锚点投影到上海）；
- **用户管理**：本地登录（PBKDF2 密码哈希、HttpOnly 会话 Cookie）、admin/dispatcher/customer 角色、用户增删改查、停用/改密；
- **订单 CRUD**：新增/查看/修改/删除业务订单，关联 customer 用户，取/送节点、时间窗、状态、备注；订单持久化到 SQLite；
- 命令行也可跑：见根 `README.md` 的 `experiment / repro / benchmark / web`。

默认页面加载 `configs/experiment-smoke.yaml`（12×12 路网、4 骑手、600 秒、2 个种子）是为了 **点击后亚秒级返回**，不是主实验的 1000 单/日场景；主实验配置在 `configs/experiment-main.yaml`。
当前 S2/S3 默认使用 2026-12-28 经独立验证的校准权重（D-010，`w=(.30,.30,0,.40)`）；旧 v0.1 权重的负结果保留在历史报告中。

## 还没做 / 当前边界

- **真实用户试用、两段视频、需求/设计正式会签、独立完整用户手册**仍属结项材料待补；
- **PostgreSQL 未接**：运行历史、用户/会话、订单均在本机 SQLite；仅本地单进程，不含并发写入/高可用保证；
- **业务后台认证是本地 MVP 级别**：PBKDF2-SHA256 + HttpOnly 会话 Cookie，但没有找回密码/验证码/登录限流/CSRF 专用令牌/细粒度审计；默认管理员密码仅用于本地演示，生产使用前必须覆盖；
- **订单 CRUD 与调度仿真解耦**：订单是业务订单台账，不会自动进入当前仿真场景；当前回放仍由配置/种子生成订单。真实地图上的骑手/订单来自当前仿真帧，不是订单台账；
- **真实地图依赖外网**：底图瓦片来自 OpenStreetMap；合成路网按固定演示锚点（上海）投影，不是真实城市路网；断网时地图底图为空但页面仍可用；
- 页面导出的是当前小场景单次运行/当前对比表；大规模 5 种子实验与 ε 扫描仍需命令行 `python -m dispatch experiment`（旧 seeds 的 ε 扫描已按 D-010 重跑）；
- Docker 镜像已由 GitHub Actions 实际构建并通过容器冒烟（本机无 Docker）；视频、正式评审、用户手册等结项材料后置。

## 运行验证（本机真实浏览器）

`scripts/smoke_web_playwright.py` 用本机 Edge 无头模式实际打开页面验证基础回放链路（自动四策略对比 → 指标/对比 → 回放/理由 → 导出 → 刷新后历史仍在 → 打开历史结果 → 切换 S1）。当前 Vue 版记录在 `results/screenshots/mvp_browser_smoke_vue.json`。
`scripts/smoke_features_playwright.py` 验证扩展功能：真实地图 OSM 瓦片实际加载、管理员登录、创建 customer、创建订单、退出登录，全程 JS 错误 0；记录在 `results/screenshots/mvp_features_smoke.json`。本环境两次冒烟均 `passed=true`。
