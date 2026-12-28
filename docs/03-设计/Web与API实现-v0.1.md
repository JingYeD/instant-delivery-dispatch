# Web 与 API 实现 v0.2（MVP 交互改版）

更新：2026-12-28。对应代码：`src/dispatch/web/app.py`、`src/dispatch/web/store.py`、`frontend/`（Vue 3 + Vite）、`src/dispatch/web/static/`（构建产物）、`src/dispatch/simulation/replay.py`。

## 已实现接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/` | Vue 3 + Vite 三视图调度台入口（构建产物，`/assets/*` 为静态资源） |
| GET | `/legacy` | 迁移前的原生 HTML/JS 页面（备用回退） |
| GET | `/assets/*` | Vite 构建的 JS/CSS |
| GET | `/api/health` | 服务状态、版本、历史记录数量 |
| GET | `/api/config` | 当前加载的实验配置摘要（默认 `configs/experiment-smoke.yaml`） |
| POST | `/api/runs` | body `{strategy, seed, epsilon}`；同步运行一次并返回 run_id、指标、事件数，自动存入 SQLite |
| GET | `/api/runs` | 历史运行列表（SQLite 持久化，最新在前） |
| GET | `/api/runs/{id}` | 运行摘要 + K1–K8 指标 |
| GET | `/api/runs/{id}/replay?decisions_only=&limit=` | 回放帧 + 订单/骑手元数据；帧里带 order_id/rider_id，limit 防大响应 |
| GET | `/api/runs/{id}/explanations/{order_id}` | 该单每次派单尝试的 rider、成本分项、得分、理由、候选数 |
| GET | `/api/runs/{id}/export/metrics.json` | 指标 JSON 下载 |
| GET | `/api/runs/{id}/export/metrics.csv` | 指标 CSV 下载（UTF-8 BOM，两列 metric,value） |
| GET | `/api/runs/{id}/export/replay.json` | 完整回放帧 JSON 下载 |
| GET | `/api/runs/{id}/export/result.json` | 完整结果 JSON（摘要/指标/回放/全部解释） |
| GET | `/api/runs/{id}/export/explanation/{order_id}.json` | 单订单派单理由 JSON 下载 |

## 新版前端（2026-12-28 重做）

1. **直接进入演示**：页面打开自动用同一种子/ε 跑一次 S0–S3 四策略对比，立即出现结果，不需要先找按钮。
2. **策略卡片**：S0–S3 四张大卡，中文写清“逐单贪心 / 批量匹配 / 贪心+预测 / 匹配+预测”的区别；点卡片选中，蓝色按钮“运行选中的策略”；橙色按钮“一键对比 S0–S3”。
3. **中文结果**：先用一行结论 + 4 张大号数卡（准时率 K1、P95 送达 K2、空驶率 K4、平均等餐 K3），再可展开 K1–K8 全部明细和超时归因；没有等餐样本时显示“无等餐样本”而不是空数字。
4. **对比表**：同一批订单/种子/ε 对比 S0–S3，每列最优值标绿；每行按钮可切换查看该策略回放/理由。
5. **回放**：Canvas 画路网、取/送点、骑手位置/目标线；支持上一帧/下一帧/播放暂停/速度选择/时间条拖动；事件中文提示（“订单已派给骑手 · 订单 #17 · 骑手 #3”），显示仿真时间与总时长。
6. **订单理由**：右侧订单列表直接点击，不再手输订单号；显示派给哪个骑手、候选数、总分与 Δ里程 / Δ松弛度 / Δ等餐 / SLA 四项成本分解。
7. **导出按钮**：指标 CSV、指标 JSON、回放 JSON、完整结果 JSON、当前订单理由 JSON、对比表 CSV（前端生成）。
8. **历史运行记录**：每次运行（含自动对比产生的 4 条）写入本机 SQLite；刷新页面/重启服务后记录仍在，可点“打开结果”恢复指标、回放和理由。默认数据库 `results/web_state/runs.sqlite3`（gitignore），可用 `DISPATCH_WEB_DATA_DIR` 或 `create_app(data_dir=...)` 改位置。

## 功能边界

- 运行存储：本地 SQLite（标准库 sqlite3，WAL），仅本地单进程；没有用户/权限/并发写入保证；PostgreSQL 未接。
- 前端已迁移 **Vue 3 + Vite**（`frontend/`），构建到 `src/dispatch/web/static/`；旧原生页面保留在 `/legacy`；本环境无法在真实浏览器复测，已通过 Vite build、Vitest/jsdom 组件测试和 FastAPI 静态资源测试验证。
- 默认只加载小规模 smoke 配置以保证交互响应 <1s；可通过 `DISPATCH_WEB_CONFIG` 或 `--config` 指向 `experiment-main.yaml`（注意单次交互运行约 10–30 秒，历史帧体积也会变大）。
- 页面导出的是**单次运行**数据；全套 5 种子实验/ε 扫描仍用命令行 `python -m dispatch experiment`。
- 启动：`python -m dispatch web --port 8000`，或双击仓库根 `start-mvp.cmd`。

## 自动化验证

- `tests/unit/test_web_api.py`：Vue 入口与 `/assets`、`/legacy`、health/config、未知策略/非法 ε、单次运行、回放（完整/仅决策/截断）、解释、所有导出接口、**关闭并重开 app 后 SQLite 历史仍在且 run 编号继续递增**、404。
- `frontend/tests/App.spec.js`（Vitest + jsdom）：自动四策略对比、指标/对比/回放/解释/历史渲染、启用改派开关；已通过。
- `tests/unit/test_pause_replay.py`：暂停/继续与连续运行等价、回放最终状态一致。
- `scripts/smoke_web_playwright.py`：迁移前原生页面的 Edge headless 冒烟记录于 `results/screenshots/mvp_browser_smoke.json`（`passed=true`，JS 错误 0）；Vue 新版尚未在本环境真实浏览器复测。
