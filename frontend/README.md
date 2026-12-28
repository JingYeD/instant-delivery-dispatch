# frontend

Vue 3 + Vite 调度台（三视图：指标结果、轨迹回放、策略切换）。

## 开发/构建

```powershell
cd frontend
pnpm install
pnpm dev          # 本地开发服务器（Vite）
pnpm build        # 构建到 ../src/dispatch/web/static
```

- 构建产物 `src/dispatch/web/static/index.html` + `assets/` 由 FastAPI 直接服务：`http://127.0.0.1:8000/`；
- 旧版原生 HTML/JS 页面保留为 `public/legacy.html`，构建后可在 `/legacy` 访问，便于对比或回退；
- 前端只调用现有 `/api/*` 接口（运行、回放、解释、导出、历史），不修改实验核心。

> 当前环境没有 pnpm 在 PATH 时，可用 DSH 自带 Node：
> `& '<node-dir>\node.exe' '<pnpm-dir>\pnpm.mjs' install --config.node-linker=hoisted`
> 再执行 `& '<node-dir>\node.exe' 'node_modules\vite\bin\vite.js' build`。
