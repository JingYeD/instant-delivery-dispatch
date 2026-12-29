# Web 与 API 实现 v1.0（交互调度台 + 业务/历史管理扩展）

更新：2026-12-28（用户管理 / 订单 CRUD / 真实地图 / Web 批量实验 / 历史运行管理扩展）。对应代码：`src/dispatch/web/app.py`、`src/dispatch/web/store.py`、`src/dispatch/web/business.py`、`src/dispatch/web/batch.py`、`frontend/`（Vue 3 + Vite + Leaflet）、`src/dispatch/web/static/`（构建产物）、`src/dispatch/simulation/replay.py`。

> 版本归档（2026-12-30）：本文件内容更新至 2026-12-28；2026-12-30 按最终结项将文档版本统一归档为 v1.0。原更新记录与 Git 历史保持不变。

## 接口清单

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/` | Vue 3 + Vite 三视图调度台入口（构建产物，`/assets/*` 为静态资源） |
| GET | `/legacy` | 迁移前的原生 HTML/JS 页面（备用回退） |
| GET | `/assets/*` | Vite 构建的 JS/CSS |
| GET | `/api/health` | 服务状态、版本、历史记录数量 |
| GET | `/api/config` | 当前加载的实验配置摘要（默认 `configs/experiment-smoke.yaml`） |
| POST | `/api/runs` | body `{strategy, seed, epsilon}`；同步运行一次并返回 run_id、指标、事件数，自动存入 SQLite |
| GET | `/api/runs` | 历史运行列表（SQLite 持久化，最新在前；含 `created_at`、`name`、策略、种子、ε、K1） |
| GET | `/api/runs/{id}` | 运行摘要 + K1–K8 指标（含 `name`） |
| PATCH | `/api/runs/{id}` | admin 重命名历史运行，body `{name}`；最长 80 字符，空字符串清除名称 |
| DELETE | `/api/runs/{id}` | admin 删除历史运行 |
| GET | `/api/runs/{id}/replay?decisions_only=&limit=` | 回放帧 + 订单/骑手元数据；帧里带 order_id/rider_id，limit 防大响应 |
| GET | `/api/runs/{id}/explanations/{order_id}` | 该单每次派单尝试的 rider、成本分项、得分、理由、候选数 |
| GET | `/api/runs/{id}/export/metrics.json` | 指标 JSON 下载 |
| GET | `/api/runs/{id}/export/metrics.csv` | 指标 CSV 下载（UTF-8 BOM，两列 metric,value） |
| GET | `/api/runs/{id}/export/replay.json` | 完整回放帧 JSON 下载 |
| GET | `/api/runs/{id}/export/result.json` | 完整结果 JSON（摘要/指标/回放/全部解释） |
| GET | `/api/runs/{id}/export/explanation/{order_id}.json` | 单订单派单理由 JSON 下载 |
| POST | `/api/auth/login` | body `{username,password}`；验证后设置 HttpOnly 会话 Cookie `dispatch_session` |
| POST | `/api/auth/logout` | 删除当前会话并清 Cookie |
| GET | `/api/auth/me` | 返回 `{user}`；未登录/会话失效时 `user=null`（200，避免前端控制台账 401） |
| GET | `/api/users` | admin 列出用户（含 order_count；不返回 password_hash）；可选 `role` 过滤 |
| GET | `/api/users/{id}` | admin 查看单个用户 |
| POST | `/api/users` | admin 创建用户（username/display_name/phone/role/password/active） |
| PATCH | `/api/users/{id}` | admin 修改用户（可选改密、角色、启停用、手机等；保护最后一个活跃管理员和当前登录管理员） |
| DELETE | `/api/users/{id}` | admin 删除用户；不能删当前用户；有订单的用户返回 409 |
| GET | `/api/customers` | admin/dispatcher 列出 `customer` 角色用户（供订单客户选择） |
| GET | `/api/orders` | admin/dispatcher 列出订单；可选 `customer_id`、`status` 过滤；订单带 customer_name |
| GET | `/api/orders/{id}` | admin/dispatcher 查看单个订单 |
| POST | `/api/orders` | admin/dispatcher 创建订单（customer_id、取/送节点、created_s、promised_s、status、note） |
| PATCH | `/api/orders/{id}` | admin/dispatcher 修改订单；校验 customer 角色、节点范围、承诺时间不早于下单时间 |
| DELETE | `/api/orders/{id}` | admin/dispatcher 删除订单 |
| POST | `/api/orders/dispatch` | admin/dispatcher 用 pending 订单替换本次仿真订单流并运行（strategy/seed/epsilon/order_ids 可选；回填订单终态并返回 run 摘要） |
| POST | `/api/batch/jobs` | 创建批量实验后台任务；body `{strategies, seeds, epsilons}` 可选，默认取当前 Web 配置；最多 200 次运行 |
| GET | `/api/batch/jobs` | 列出批量任务（不含结果，最新在前） |
| GET | `/api/batch/jobs/{id}` | 查询进度；完成时返回 summaries/aggregate/effects/summary_table |
| GET | `/api/batch/jobs/{id}/export.json` | 已完成任务的完整 JSON 下载 |
| GET | `/api/batch/jobs/{id}/export.csv` | 已完成任务的汇总 CSV 下载（长表：epsilon,strategy,n,metric,mean,ci95_half） |

## 新版前端（2026-12-28 重做）

1. **直接进入演示**：页面打开自动用同一种子/ε 跑一次 S0–S3 四策略对比，立即出现结果，不需要先找按钮。
2. **策略卡片**：S0–S3 四张大卡，中文写清“逐单贪心 / 批量匹配 / 贪心+预测 / 匹配+预测”的区别；点卡片选中，蓝色按钮“运行选中的策略”；橙色按钮“运行 S0–S3 对比”。
3. **结果概览**：显示当前运行对象（run、策略、种子、ε）与一行结论 + 4 张大号数卡（准时率 K1、P95 送达 K2、空驶率 K4、平均等餐 K3），再可展开 K1–K8 全部明细和超时归因；没有等餐样本时显示“无等餐样本”而不是空数字。
4. **策略对比**：同一批订单/种子/ε 对比 S0–S3，并显示对比对象（策略、种子、ε）；每列最优值标绿；每行按钮可切换查看该策略回放/解释。
5. **回放**：显示当前回放对象（run、策略、种子、ε）；Canvas 画路网、取/送点、骑手位置/目标线；支持上一帧/下一帧/播放暂停/速度选择/时间条拖动；事件中文提示（“订单已派给骑手 · 订单 #17 · 骑手 #3”），显示仿真时间与总时长。
6. **订单解释**：右侧订单列表直接点击，不再手输订单号；显示派给哪个骑手、候选数、总分与 Δ里程 / Δ松弛度 / Δ等餐 / SLA 四项成本分解。
7. **导出按钮**：指标 CSV、指标 JSON、回放 JSON、完整结果 JSON、当前订单理由 JSON、对比表 CSV（前端生成）；服务端导出接口以附件返回，前端通过 Blob 触发浏览器下载到默认下载目录；页面导出区显示该提示。
8. **历史运行记录**：每次运行（含自动对比产生的 4 条）写入本机 SQLite；刷新页面/重启服务后记录仍在，列表中显示运行时间、名称、策略、种子与 ε，可点“打开结果”恢复指标、回放和理由。admin 登录后可重命名或删除历史运行（`PATCH/DELETE /api/runs/{id}`），其他角色仅可查看。默认数据库 `results/web_state/runs.sqlite3`（gitignore），可用 `DISPATCH_WEB_DATA_DIR` 或 `create_app(data_dir=...)` 改位置；旧数据库启动时自动补 `name` 列。
9. **真实地图**（2026-12-28 扩展）：回放区提供 `Canvas 俯视图 / 真实地图（OpenStreetMap）` 切换；Leaflet 以 OSM 为底图，按当前帧绘制骑手/取送点/在途线和选中订单轨迹。合成路网投影到固定演示锚点（上海）；地理坐标只用于可视化，不改变仿真距离/指标。
10. **业务后台**（2026-12-28 扩展）：`BusinessAdmin` 组件提供登录、用户管理（admin/dispatcher/customer）、订单 CRUD；admin 可管理用户，admin/dispatcher 可管理订单；customer 仅作为订单客户。订单管理页提供 **“派单（N 张 pending）”**：调用 `POST /api/orders/dispatch`，用台账 pending 订单替换自动生成的订单流运行 S0–S3，运行后自动打开结果并把订单状态回填为仿真终态。默认管理员 `admin / admin123`（`DISPATCH_ADMIN_USERNAME`/`DISPATCH_ADMIN_PASSWORD` 可覆盖）。
11. **批量实验面板**（2026-12-28 补齐）：`BatchPanel` 组件显示当前配置的策略/种子/ε 默认值，允许勾选策略、输入多个 seeds 与 ε；提交后后台线程运行，页面每 0.8s 轮询 `completed/total`，完成后展示 K1/K2/K3/K4 均值±95%CI，支持完整 JSON 与汇总 CSV 下载。任务保存在当前服务进程内存，重开页面会恢复最近任务；服务重启后任务丢失；单任务上限 200 次运行。

## 功能边界

- 运行存储：本地 SQLite（标准库 sqlite3，WAL），仅本地单进程；PostgreSQL 未接。
- 用户/会话/订单存储：`results/web_state/business.sqlite3`（与 runs.sqlite3 分文件）。密码使用 PBKDF2-SHA256（16 字节盐、200k 迭代）；会话 token 仅以 SHA-256 摘要入库，Cookie 为 HttpOnly/SameSite=Lax、7 天有效。属于本地单机演示认证，不含找回密码/验证码/限流/CSRF 专用令牌/审计与生产级权限矩阵。
- 角色：`admin`（可管理用户与订单）、`dispatcher`（可管理订单、可读客户列表）、`customer`（作为订单客户的账号；可登录但无后台权限）。
- 订单 CRUD 是业务订单台账；**台账派单**（`POST /api/orders/dispatch`）只用本次选中的 pending 订单替换仿真订单流，不会把台账订单和自动生成订单混合。出餐时长按配置 `meal_prep_mean_s` 固定估算，请求中不支持随机出餐真值/取消流；订单取/送节点受当前 Web 配置的网络规模校验；真实地图显示的是当前仿真帧，不额外叠加未派单台账订单。
- 真实地图依赖浏览器访问 OpenStreetMap 瓦片；合成路网是演示地理锚点投影，非真实城市路网。
- 前端已迁移 **Vue 3 + Vite**（`frontend/`，另加 Leaflet 1.9.4），构建到 `src/dispatch/web/static/`；旧原生页面保留在 `/legacy`；基础页与扩展功能均已用本机 Edge 无头 Playwright 复测。
- 默认只加载小规模 smoke 配置以保证交互响应 <1s；可通过 `DISPATCH_WEB_CONFIG` 或 `--config` 指向 `experiment-main.yaml`（注意单次交互运行约 10–30 秒，历史帧体积也会变大）。
- 批量实验：`POST /api/batch/jobs` 与单次 `/api/runs` 一样不做登录鉴权（本地单用户演示版）；后台任务无持久化队列、无取消按钮，结果只保存在进程内存；所用场景是 Web 启动时的 `DISPATCH_WEB_CONFIG`（要跑 main/1000 单配置需切换启动配置，任务耗时也会显著增加）；正式归档/长任务仍建议命令行 `python -m dispatch experiment`。页面单次运行/对比导出接口仍只导当前单次运行。
- 启动：桌面版双击根目录 `dispatch.exe`；或用 `python -m dispatch web --port 8000`、Docker 在浏览器中打开（需本机装有 Python 3.12 与依赖）。

## 自动化验证

- `tests/unit/test_web_api.py`：Vue 入口与 `/assets`、`/legacy`、health/config、未知策略/非法 ε、单次运行、回放（完整/仅决策/截断）、解释、所有导出接口、**关闭并重开 app 后 SQLite 历史仍在且 run 编号继续递增**、历史重命名/删除的管理员权限与结果导出、404。
- `tests/unit/test_auth_users_orders.py`：密码哈希、登录/me/登出、admin 用户 CRUD、角色与最后一个管理员保护、订单 CRUD 与节点/时间/客户校验、订单关联用户删除保护、dispatcher 权限与改密、待派订单派单/状态回填/默认选单与 horizon 校验。
- `frontend/tests/App.spec.js`（Vitest + jsdom）：自动四策略对比、指标/对比/回放/解释/历史渲染、启用改派开关。
- `frontend/tests/BusinessAdmin.spec.js`（Vitest + jsdom）：登录、创建用户、切换订单页、创建订单、台账派单。
- `frontend/tests/BatchPanel.spec.js`（Vitest + jsdom）：配置默认值、提交批量任务、轮询完成、渲染汇总表。
- `tests/unit/test_batch_jobs.py`：批量任务后台执行、进度/结果、JSON/CSV 导出、未知策略/空 seeds/超上限校验。
- `tests/unit/test_pause_replay.py`：暂停/继续与连续运行等价、回放最终状态一致。
- `scripts/smoke_web_playwright.py`：基础 Vue 页 Edge headless 冒烟；`results/screenshots/browser_smoke_legacy.json` 与 `browser_smoke_vue.json`（`passed=true`，JS 错误 0）。
- `scripts/smoke_features_playwright.py`：扩展功能 Edge headless 冒烟（真实地图瓦片、登录、建用户、建订单、台账派单打开结果、5 种子/2 ε 批量实验、退出）；`results/screenshots/features_smoke.json`（`passed=true`，JS 错误 0）。
