<template>
  <header class="topbar">
    <div class="brand">
      <div class="logo">D</div>
      <div>
        <h1>同城即时配送 · 智能派单台</h1>
        <p>策略配置 → 运行 → 结果指标 → 轨迹回放 → 派单解释</p>
      </div>
    </div>
    <div class="scenario" id="scenarioBadge">{{ scenarioBadgeText }}</div>
  </header>

  <main class="wrap">
    <section class="panel" id="controlPanel">
      <div class="section-head">
        <div>
          <h2><span class="stepnum">1</span>策略配置与运行</h2>
          <p class="lead">四个策略来自项目规划书的 2×2 消融设计：换算法或换信息条件，其他条件保持不变。</p>
        </div>
      </div>
      <div class="strategy-grid" id="strategyGrid">
        <button
          v-for="s in CARD_STRATS"
          :key="s.id"
          class="strategy-option"
          :class="{ active: state.strategy === s.id }"
          :data-strategy="s.id"
          type="button"
          @click="selectStrategy(s.id)"
        >
          <span class="mark">{{ s.mark }}</span>
          <span class="sid">{{ s.id }}</span>
          <span class="sname">{{ s.name }}</span>
          <span class="sdesc">{{ s.desc }}</span>
        </button>
      </div>
      <div class="params">
        <label class="field">演示种子<input id="seed" v-model.number="state.seed" type="number" style="width:92px" @change="onSeedChange"></label>
        <label class="field">出餐预测误差 ε<select id="epsilon" v-model="state.epsilon" @change="onEpsilonChange">
          <option value="0">0（完全准确）</option>
          <option value="0.1">10%（默认）</option>
          <option value="0.2">20%</option>
        </select></label>
        <label class="field" title="对 S2/S3 启用改派：每轮派单后重估已派未取订单">
          <span style="display:flex;align-items:center;gap:6px;color:var(--ink);padding-bottom:9px">
            <input id="reassignToggle" type="checkbox" :checked="state.reassignOn" style="padding:0" @change="onReassignToggle"> 启用改派（S2→S2r / S3→S3r）
          </span>
        </label>
        <button class="btn-primary" id="runBtn" :disabled="state.busy" @click="runSelected">{{ runBtnText }}</button>
        <button class="btn-compare" id="compareBtn" :disabled="state.busy" @click="runCompare(false)">{{ compareBtnText }}</button>
        <span class="muted" style="font-size:12px;padding-bottom:10px">对比会用同一种子、同一 ε 依次跑四个策略</span>
      </div>
      <div class="statusline" id="status" :class="{ error: state.statusError }" role="status">{{ state.statusText }}</div>
    </section>

    <section class="panel" id="resultsPanel">
      <div class="section-head">
        <div>
          <h2><span class="stepnum teal">2</span>结果概览</h2>
          <p class="lead">当前运行的关键指标如下；完整指标明细和计数见下方。</p>
        </div>
        <div style="display:flex;align-items:center;gap:6px"><span class="muted" style="font-size:12px">当前运行</span><span class="badge" id="runTag">{{ runTagText }}</span></div>
      </div>
      <div class="verdict" id="verdict" :class="{ warn: verdictWarn }">{{ verdictText }}</div>
      <div class="cards" id="cards" v-html="cardsHtml"></div>
      <details id="detailBox"><summary>展开全部指标明细（K1–K8、超时归因、计数）</summary><div id="metricsDetail" v-html="metricsDetailHtml"></div></details>
      <div class="exportbar">
        <span>导出当前运行：</span>
        <button id="exportCsvBtn" @click="exportMetricsCsv">指标 CSV</button>
        <button id="exportJsonBtn" @click="exportMetricsJson">指标 JSON</button>
        <button id="exportReplayBtn" @click="exportReplayJson">回放 JSON</button>
        <button id="exportFullBtn" @click="exportFullJson">完整结果 JSON</button>
        <button id="exportExplainBtn" @click="exportExplainJson">当前订单理由 JSON</button>
        <button id="exportCompareBtn" @click="exportCompareCsv">对比表 CSV</button>
      </div>
      <div class="export-hint">导出文件由浏览器下载，默认保存在浏览器下载目录（通常为本机 Downloads）；如浏览器启用了“下载前询问保存位置”，会弹出保存对话框。</div>
    </section>

    <section class="panel" id="comparePanel">
      <div class="section-head">
        <h2><span class="stepnum orange">3</span>策略对比</h2>
        <span class="badge" id="compareSubject">{{ compareSubjectText }}</span>
      </div>
      <p class="lead">运行 S0–S3 对比后，下表使用同一组订单、同一种子、同一 ε；绿色表示该列最优。</p>
      <div style="overflow:auto">
        <table class="compare" id="compareTable">
          <thead><tr><th>策略</th><th>准时率 K1 ↑</th><th>P95 送达 ↓</th><th>空驶率 K4 ↓</th><th>平均等餐 K3 ↓</th><th>超时单 ↓</th><th></th></tr></thead>
          <tbody id="compareBody" v-html="compareBodyHtml" @click="onCompareClick"></tbody>
        </table>
      </div>
      <div id="compareEmpty" class="emptyhint" :style="{ display: compareEmptyVisible ? 'block' : 'none' }">尚无对比结果：请点击上方“运行 S0–S3 对比”。</div>
      <div class="legendnote">说明：K1 越高越好；P95、空驶率、等餐、超时单越低越好。这里是小场景演示，不是千单主实验。</div>
    </section>

    <section class="panel" id="replayPanel">
      <h2><span class="stepnum navy">4</span>轨迹回放与派单解释</h2>
      <p class="lead">拖动时间条或播放回放；选择右侧订单可查看成本分解与派单理由。</p>
      <div class="subject-line" id="replaySubject">当前回放对象：<b>{{ replaySubjectText }}</b></div>
      <div class="replay-grid">
        <div class="canvas-box">
          <div class="view-switch">
            <button class="btn-small" :class="{ active: !state.mapMode }" @click="setMapMode(false)">Canvas 俯视图</button>
            <button class="btn-small" :class="{ active: state.mapMode }" @click="setMapMode(true)">真实地图（OpenStreetMap）</button>
          </div>
          <canvas v-show="!state.mapMode" ref="canvasRef" id="canvas" width="820" height="580"></canvas>
          <MapView
            v-if="state.mapMode"
            :frames="state.frames"
            :frame-index="state.frameIndex"
            :orders="state.orders"
            :network-size="state.networkSize"
            :spacing-m="state.spacingM"
            :selected-order="state.selectedOrder"
          />
          <div class="legend">
            <span><i class="dot" style="background:#8896a8"></i>空闲骑手</span>
            <span><i class="dot" style="background:#1f6feb"></i>在途骑手</span>
            <span><i class="dot" style="background:#f59e0b"></i>取货点</span>
            <span><i class="dot" style="background:#10b981"></i>送达点</span>
          </div>
          <div class="timeline">
            <div class="timerow">
              <button id="prevBtn" class="btn-small" title="上一帧" @click="prevFrame">◀ 上一帧</button>
              <button id="playBtn" class="btn-primary btn-small" @click="togglePlay">{{ playLabel }}</button>
              <button id="nextBtn" class="btn-small" title="下一帧" @click="nextFrame">下一帧 ▶</button>
              <input id="frameSlider" v-model.number="state.frameIndex" type="range" min="0" :max="frameSliderMax">
              <select id="speed" v-model.number="state.speed" aria-label="播放速度" style="padding:5px 6px;font-size:12px" @change="onSpeedChange">
                <option :value="240">慢速</option>
                <option :value="120">中速</option>
                <option :value="45">快速</option>
              </select>
            </div>
            <div style="display:flex;justify-content:space-between;gap:12px;margin-top:6px"><span class="timebig" id="frameTime">{{ frameTimeText }}</span><span class="muted" id="frameLabel">{{ frameLabelText }}</span></div>
            <div class="frameinfo" id="frameInfo">{{ frameInfoText }}</div>
          </div>
        </div>
        <div class="orderpanel">
          <div class="explainhead">订单列表 <span id="orderSummary" class="muted" style="font-weight:400;font-size:12px">{{ orderSummaryText }}</span></div>
          <div class="orders" id="orderList" v-html="orderListHtml" @click="onOrderListClick"></div>
          <div class="explainhead" id="selectedOrderTitle">{{ selectedOrderTitle }}</div>
          <div id="explainOut" v-html="explanationHtml"></div>
        </div>
      </div>
    </section>

    <section class="panel" id="historyPanel">
      <h2><span class="stepnum teal">5</span>历史运行记录</h2>
      <p class="lead">每次运行都会存进本机 SQLite（含时间、运行编号、策略、种子与 ε）；管理员可重命名或删除记录。</p>
      <div class="history-admin-bar">
        <span v-if="isAdmin">管理员：{{ state.authUser.display_name }}，可直接重命名或删除历史记录</span>
        <span v-else>历史管理需要管理员权限 <a href="#adminPanel" class="btn-small">管理员登录</a></span>
      </div>
      <div id="historyList" :class="historyClass" v-html="historyHtml" @click="onHistoryClick"></div>
    </section>

    <BusinessAdmin @run-created="onAdminRunCreated" @auth-changed="onAuthChanged" />

    <BatchPanel />

    <div class="foot">同城即时配送智能派单系统 V1.0 · 可交互调度台 · 运行历史保存在本机 SQLite（results/web_state），重启仍在</div>
  </main>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import BatchPanel from './components/BatchPanel.vue'
import BusinessAdmin from './components/BusinessAdmin.vue'
import MapView from './components/MapView.vue'

const CARD_STRATS = [
  { id: 'S0', mark: '基线', name: '逐单贪心', desc: '逐单选择成本最低的骑手 · 只用基础信息' },
  { id: 'S1', mark: '算法', name: '批量匹配', desc: '批量匹配 + 取送插入 · 只用基础信息' },
  { id: 'S2', mark: '信息', name: '贪心 + 预测', desc: '逐单贪心 + 出餐预测 + SLA 约束' },
  { id: 'S3', mark: '完整方案', name: '匹配 + 预测', desc: '批量匹配 + 插入 + 出餐预测 + SLA' },
]

const INFO = {
  S0: { name: '逐单贪心', short: '基线' },
  S1: { name: '批量匹配', short: '算法' },
  S2: { name: '贪心 + 预测', short: '信息' },
  S3: { name: '匹配 + 预测', short: '完整方案' },
  S2r: { name: '贪心 + 预测 + 改派', short: '改派' },
  S3r: { name: '匹配 + 预测 + 改派', short: '改派' },
}
const STRAT_ORDER = ['S0', 'S1', 'S2', 'S2r', 'S3', 'S3r']
const REASSIGN_MAP = { S2: 'S2r', S3: 'S3r' }
const EVENT_CN = {
  order_arrived: '订单到达', dispatch_tick: '到达派单时刻', order_pending: '订单退回待派（改派评估）',
  order_assigned: '订单已派给骑手', travel_started: '骑手出发', rider_arrived: '骑手到站',
  order_picked_up: '骑手已取货', order_delivering: '开始配送', order_delivered: '准时送达',
  order_timed_out: '超时送达', order_cancelled: '订单取消', rider_idle: '骑手回到空闲',
  cancellation_ignored: '取消未生效', pickup_ready: '出餐完成',
}
const REASON_CN = {
  greedy: '逐单贪心：成本最低', nearest_rider: '最近骑手基线：到取货点 ETA 最短',
  matched: '批量匹配：全局分配最优', 'reassign:greedy': '改派：按成本重估后改派给更优骑手',
  'reassign:matched': '改派：批量匹配重估后改派给更优骑手', no_feasible_rider: '没有可行骑手',
  'virtual:cost>threshold': '成本过高 → 本批不派',
  'virtual:no profitable feasible rider': '没有可接受的低成本方案 → 本批不派',
  'virtual:becomes_unprofitable_after_recompute': '复算后成本过高 → 本批不派',
  'virtual:became_unprofitable_after_recompute': '复算后成本过高 → 本批不派',
}
const STATE_CN = {
  pending: '待派', assigned: '已派', picked_up: '已取', delivering: '配送中',
  delivered: '已送达', timed_out: '超时', cancelled: '取消',
}

const fmt = (v, d = 2) => (v === null || v === undefined || Number.isNaN(Number(v))) ? '—' : Number(v).toFixed(d)
const pct = (v, d = 1) => (v === null || v === undefined) ? '—' : (Number(v) * 100).toFixed(d) + '%'
const secs = (v, d = 1) => (v === null || v === undefined) ? '—' : Number(v).toFixed(d) + ' 秒'
const cnReason = (r) => REASON_CN[r] || r || '—'
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
function fmtDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
}

const state = reactive({
  config: null,
  strategy: 'S3',
  busy: false,
  runs: {},
  runKey: '',
  current: null,
  frames: [],
  orders: [],
  networkSize: 12,
  spacingM: 120,
  mapMode: false,
  frameIndex: 0,
  timer: null,
  selectedOrder: null,
  seed: 101,
  epsilon: '0.1',
  reassignOn: false,
  speed: 120,
  statusText: '正在加载配置…',
  statusError: false,
  history: [],
  historyLoaded: false,
  historyError: '',
  authUser: null,
  explanation: null,
  explanationLoading: false,
  explanationError: '',
  frameError: '',
})

const canvasRef = ref(null)

function apiReassignOn() { return state.reassignOn }
function activeStrategies() { return apiReassignOn() ? ['S0', 'S1', 'S2r', 'S3r'] : ['S0', 'S1', 'S2', 'S3'] }
function effectiveStrategy(s) { return apiReassignOn() ? (REASSIGN_MAP[s] || s) : s }
function baseStrategy(s) { return (s === 'S2r' || s === 'S3r') ? s.slice(0, -1) : s }
function currentSeed() { return Number(state.seed || 101) }
function currentEps() { return Number(state.epsilon || 0.1) }
function runKey() { return currentSeed() + '|' + currentEps() + '|' + (apiReassignOn() ? 'r' : '0') }
function setStatus(text, error = false) { state.statusText = text; state.statusError = error }
function setBusy(b) { state.busy = b }
function selectStrategy(name) { state.strategy = name }
function onSeedChange() { if (state.current) setStatus('种子已改动：点击运行或对比后会按新种子重新跑。') }
function onEpsilonChange() { if (state.current) setStatus('ε 已改动：点击运行或对比后会按新 ε 重新跑。') }
function onReassignToggle(e) {
  state.reassignOn = e.target.checked
  state.runs = {}
  state.runKey = runKey()
  setStatus(state.reassignOn ? '已启用改派：S2/S3 将按 S2r/S3r 运行（点击运行或对比）。' : '已关闭改派：恢复 S0–S3 原策略。')
}
function setMapMode(on) {
  state.mapMode = on
  if (!on) nextTick(() => draw())
}

async function api(path, opts) {
  const r = await fetch(path, opts)
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.detail || ('HTTP ' + r.status))
  return data
}
async function postRun(name) {
  return await api('/api/runs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ strategy: name, seed: currentSeed(), epsilon: currentEps() }),
  })
}
function ensureRunKey() {
  const k = runKey()
  if (state.runKey !== k) {
    state.runs = {}
    state.runKey = k
    state.current = null
  }
}
function sortedRunStrategies() {
  return Object.keys(state.runs).sort((a, b) => STRAT_ORDER.indexOf(a) - STRAT_ORDER.indexOf(b))
}

const isAdmin = computed(() => state.authUser?.role === 'admin')
const scenarioBadgeText = computed(() => {
  const sc = state.config?.scenario
  if (!sc) return '正在读取场景…'
  return `演示小场景 · ${sc.network_size}×${sc.network_size} 路网 · ${sc.riders} 名骑手 · ${Math.round(sc.horizon_s / 60)} 分钟`
})
const runBtnText = computed(() => {
  if (!state.config) return '▶ 运行选中的策略'
  const eff = effectiveStrategy(state.strategy)
  return `▶ 运行 ${eff} ${INFO[eff].name}`
})
const compareBtnText = computed(() => apiReassignOn() ? '运行 S0/S1/S2r/S3r 对比' : '运行 S0–S3 对比')
const runTagText = computed(() => {
  const resp = state.current
  if (!resp) return '正在准备演示…'
  return `${resp.run_id} · ${resp.strategy} ${INFO[resp.strategy]?.name || ''} · 种子 ${resp.seed} · ε ${resp.epsilon}`
})
const replaySubjectText = computed(() => {
  const resp = state.current
  if (!resp) return '尚未选择运行'
  return `${resp.run_id} · ${resp.strategy} ${INFO[resp.strategy]?.name || ''} · 种子 ${resp.seed} · ε ${resp.epsilon}`
})
const compareSubjectText = computed(() => {
  const prefix = sortedRunStrategies().length ? '对比对象' : '对比设置'
  return `${prefix}：${activeStrategies().join(' / ')} · 种子 ${currentSeed()} · ε ${currentEps()}`
})
const verdict = computed(() => {
  const resp = state.current
  if (!resp) return { text: '正在自动运行一次四策略对比，请稍候…', warn: false }
  const m = resp.metrics
  const s = INFO[resp.strategy] || { name: resp.strategy }
  if (m.K1_on_time_rate === null || m.K1_on_time_rate === undefined) {
    return { text: `${resp.strategy} ${s.name}：本次没有完成订单（可能全部取消/未派）。`, warn: true }
  }
  return {
    text: `${resp.strategy} ${s.name}：准时率 ${pct(m.K1_on_time_rate)}，共 ${m.delivered_count ?? 0} 单送达，其中 ${m.timed_out_count ?? 0} 单超时，空驶率 ${pct(m.K4_empty_mileage_rate)}。`,
    warn: m.K1_on_time_rate < 0.9,
  }
})
const verdictText = computed(() => verdict.value.text)
const verdictWarn = computed(() => verdict.value.warn)

const cardsHtml = computed(() => {
  const resp = state.current
  if (!resp) return ''
  const m = resp.metrics
  const cards = [
    { k: '准时率', code: 'K1', v: pct(m.K1_on_time_rate), sub: `${m.on_time_count ?? '—'} 单准时 · ${m.timed_out_count ?? '—'} 单超时` },
    { k: 'P95 送达时长', code: 'K2', v: secs(m.K2_p95_delivery_s), sub: '95% 的已送达订单不超过这个时长' },
    { k: '空驶率', code: 'K4', v: pct(m.K4_empty_mileage_rate), sub: '没载任何订单时跑的路程 ÷ 总里程' },
    { k: '平均等餐', code: 'K3', v: (m.K3_mean_positive_wait_s === null || m.K3_mean_positive_wait_s === undefined) ? '无等餐样本' : secs(m.K3_mean_positive_wait_s), sub: '骑手到店后等出餐的平均时长（只计正等待）' },
  ]
  return cards.map((c) => `<div class="card"><div class="k">${c.k} <b>${c.code}</b></div><div class="v">${esc(c.v)}</div><div class="sub">${esc(c.sub)}</div></div>`).join('')
})
const metricsDetailHtml = computed(() => {
  const resp = state.current
  if (!resp) return ''
  const m = resp.metrics
  const k7 = m.K7_timeout_attribution_counts || {}
  const k7s = m.K7_timeout_attribution_shares || {}
  const rows = [
    ['K1 准时率', pct(m.K1_on_time_rate) + `（${m.on_time_count ?? '—'} / ${m.delivered_count ?? '—'} 单）`],
    ['K2 P95 送达时长', secs(m.K2_p95_delivery_s)],
    ['K3 平均等餐（仅正等待）', m.K3_mean_positive_wait_s == null ? '无等餐样本' : secs(m.K3_mean_positive_wait_s)],
    ['K4 空驶率', pct(m.K4_empty_mileage_rate)],
    ['K5 区域公平（基尼系数，越低越均衡）', fmt(m.K5_regional_gini, 3)],
    ['K6 平均改派次数（S2r/S3r 启用改派时统计）', fmt(m.K6_mean_reassignment, 2)],
    ['K7 超时归因（出餐延误 / 运力不足 / 决策失误）', `${k7.meal_delay ?? 0} / ${k7.capacity_shortage ?? 0} / ${k7.decision_error ?? 0} 单（${pct(k7s.meal_delay ?? 0, 0)} / ${pct(k7s.capacity_shortage ?? 0, 0)} / ${pct(k7s.decision_error ?? 0, 0)}）`],
    ['K8 本场景最慢一次派单决策', m.K8_max_decision_s == null ? '—' : fmt(m.K8_max_decision_s, 4) + ' 秒'],
    ['交付 / 取消 / 未完成', `${m.delivered_count ?? '—'} / ${m.cancelled_count ?? '—'} / ${m.unfinished_count ?? '—'} 单`],
    ['总共运行多少订单', `${m.total_orders ?? '—'} 单（其中超时 ${m.timed_out_count ?? '—'} 单）`],
    ['平均送达时长', secs(m.avg_delivery_s)],
    ['总里程 / 空驶里程', `${fmt((m.total_distance_m || 0) / 1000, 2)} km / ${fmt((m.empty_distance_m || 0) / 1000, 2)} km`],
  ]
  return '<table class="detailtable">' + rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('') + '</table>'
})

const compareBodyHtml = computed(() => {
  const avail = sortedRunStrategies()
  if (!avail.length) return ''
  const best = {
    k1: Math.max(...avail.map((s) => state.runs[s].metrics.K1_on_time_rate ?? -1)),
    p95: Math.min(...avail.map((s) => state.runs[s].metrics.K2_p95_delivery_s ?? Infinity)),
    k4: Math.min(...avail.map((s) => state.runs[s].metrics.K4_empty_mileage_rate ?? Infinity)),
    k3: Math.min(...avail.map((s) => state.runs[s].metrics.K3_mean_positive_wait_s ?? Infinity)),
    tout: Math.min(...avail.map((s) => state.runs[s].metrics.timed_out_count ?? Infinity)),
  }
  const bestCls = (val, b) => (val !== null && val !== undefined && val === b ? ' best' : '')
  return avail.map((s) => {
    const r = state.runs[s]
    const m = r.metrics
    const meta = INFO[s] || { name: s, short: '' }
    return `<tr class="row"><td class="strat">${s} ${esc(meta.name)}<span class="state-name">${esc(meta.short)}</span></td><td class="${bestCls(m.K1_on_time_rate, best.k1)}">${pct(m.K1_on_time_rate)}</td><td class="${bestCls(m.K2_p95_delivery_s, best.p95)}">${secs(m.K2_p95_delivery_s)}</td><td class="${bestCls(m.K4_empty_mileage_rate, best.k4)}">${pct(m.K4_empty_mileage_rate)}</td><td class="${bestCls(m.K3_mean_positive_wait_s, best.k3)}">${m.K3_mean_positive_wait_s == null ? '—' : secs(m.K3_mean_positive_wait_s)}</td><td class="${bestCls(m.timed_out_count, best.tout)}">${m.timed_out_count ?? '—'}</td><td><button class="btn-small view-run" data-view="${s}">回放 / 解释</button></td></tr>`
  }).join('')
})
const compareEmptyVisible = computed(() => sortedRunStrategies().length === 0)

const historyHtml = computed(() => {
  if (state.historyError) return `历史记录读取失败：${esc(state.historyError)}`
  if (!state.history.length) return state.historyLoaded ? '还没有历史记录：运行一次后会自动保存。' : '正在读取历史…'
  return state.history.map((r) => {
    const name = r.name ? `<span class="hname">${esc(r.name)}</span>` : ''
    const manage = isAdmin.value
      ? `<button class="btn-small rename-history" data-run="${esc(r.run_id)}">重命名</button><button class="btn-small danger delete-history" data-run="${esc(r.run_id)}">删除</button>`
      : ''
    return `<div class="history-item"><div class="hmain"><span class="hid">${esc(r.run_id)}</span>${name}<span>${esc(r.strategy)} ${esc(INFO[r.strategy]?.name || '')}</span><span class="hmeta">${esc(fmtDateTime(r.created_at))} · 种子 ${r.seed} · ε ${r.epsilon}</span><span class="hk1">准时率 ${pct(r.k1)}</span></div><div class="history-actions"><button class="btn-small open-history" data-run="${esc(r.run_id)}">打开结果</button>${manage}</div></div>`
  }).join('')
})
const historyClass = computed(() => state.history.length ? 'history-list' : 'history-empty')

const orderSummaryText = computed(() => `共 ${state.orders.length} 单，点击任意一单`)
const orderListHtml = computed(() => {
  if (!state.orders.length) return '<div class="explain-empty">当前运行没有订单。</div>'
  return state.orders.map((o) => `<button class="order-btn${state.selectedOrder === o.order_id ? ' selected' : ''}" data-order="${o.order_id}"><span>订单 #${o.order_id}</span><span class="st ${o.state}">${STATE_CN[o.state] || o.state}</span></button>`).join('')
})
const selectedOrderTitle = computed(() => {
  const oid = state.selectedOrder
  if (oid === null) return '派单理由'
  const o = state.orders.find((x) => x.order_id === oid)
  return `订单 #${oid} 的派单理由` + (o ? ` · ${STATE_CN[o.state] || o.state}` : '')
})
const explanationHtml = computed(() => {
  if (state.explanationLoading) return '<div class="explain-empty">正在读取派单理由…</div>'
  if (state.explanationError) return `<div class="explain-empty">读取失败：${esc(state.explanationError)}</div>`
  if (!state.current) return '<div class="explain-empty">从上面的订单列表中点击任意一单，会显示派给谁、成本怎么算、为什么。</div>'
  if (!state.explanation || !state.explanation.length) return '<div class="explain-empty">这一单没有派单记录：可能还没到派单时刻就取消了，或本场景未产生指派。</div>'
  return state.explanation.map((a, i) => {
    const b = a.breakdown
    const score = a.score === null || a.score === undefined ? '—' : fmt(a.score, 3)
    const who = a.rider_id === null ? '本批没有派出' : `派给骑手 #${a.rider_id}`
    const cost = b ? `<div class="costgrid"><div class="costitem"><div class="ck">Δ里程（多跑的路）</div><div class="cv">${fmt(b.mileage_m, 0)} 米</div></div><div class="costitem"><div class="ck">Δ松弛度（耽误的时间）</div><div class="cv">${fmt(b.slack_loss_s, 1)} 秒</div></div><div class="costitem"><div class="ck">Δ等餐（到店等待）</div><div class="cv">${fmt(b.waiting_delta_s, 1)} 秒</div></div><div class="costitem"><div class="ck">SLA 惩罚项</div><div class="cv">${fmt(b.sla_penalty_s, 1)} 秒</div></div></div>` : ''
    return `<div class="attempt"><div class="atitle">第 ${i + 1} 次判断 · 仿真 ${fmt(a.time, 1)} 秒 · ${esc(who)}</div><div class="reason">${esc(cnReason(a.reason))} · 总分 ${score}（越小越好） · 比较了 ${a.candidates_considered} 个候选插入位置</div>${cost}</div>`
  }).join('')
})

const frameSliderMax = computed(() => Math.max(0, state.frames.length - 1))
const playLabel = computed(() => state.timer ? '⏸ 暂停' : '▶ 播放')
const frame = computed(() => state.frames.length ? state.frames[state.frameIndex] : null)
function frameName(f) {
  const parts = [EVENT_CN[f.kind] || f.kind]
  if (f.order_id !== null && f.order_id !== undefined) parts.push(`订单 #${f.order_id}`)
  if (f.rider_id !== null && f.rider_id !== undefined) parts.push(`骑手 #${f.rider_id}`)
  return parts.join(' · ')
}
const frameTimeText = computed(() => frame.value ? `仿真时间 ${fmt(frame.value.time, 1)} 秒` : '—')
const frameLabelText = computed(() => state.frames.length && frame.value
  ? `${state.frameIndex + 1} / ${state.frames.length} 帧 · 总时长 ${fmt(state.frames[state.frames.length - 1].time, 1)} 秒`
  : '—')
const frameInfoText = computed(() => {
  if (state.frameError) return '回放加载失败：' + state.frameError
  return frame.value ? frameName(frame.value) : '运行一次实验后，这里显示当前回放到的仿真时刻与事件。'
})

function onCompareClick(e) {
  const btn = e.target.closest('.view-run')
  if (!btn) return
  const s = btn.dataset.view
  selectStrategy(baseStrategy(s))
  const r = state.runs[s]
  if (r) {
    void setCurrent(r)
    document.getElementById('replayPanel').scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
function onHistoryClick(e) {
  const openBtn = e.target.closest('.open-history')
  if (openBtn) {
    void openHistory(openBtn.dataset.run)
    return
  }
  const renameBtn = e.target.closest('.rename-history')
  if (renameBtn) {
    void renameHistory(renameBtn.dataset.run)
    return
  }
  const deleteBtn = e.target.closest('.delete-history')
  if (deleteBtn) {
    void deleteHistory(deleteBtn.dataset.run)
  }
}

async function renameHistory(runId) {
  if (!isAdmin.value) {
    setStatus('需要管理员权限才能重命名历史记录。', true)
    return
  }
  const row = state.history.find((item) => item.run_id === runId)
  const nextName = window.prompt(`为运行 ${runId} 设置名称（留空清除）`, row?.name || '')
  if (nextName === null) return
  try {
    const resp = await api('/api/runs/' + runId, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nextName }),
    })
    if (state.current?.run_id === runId) state.current.name = resp.name || ''
    await loadHistory()
    setStatus(`已更新 ${runId} 的名称。`)
  } catch (e) {
    setStatus('重命名失败：' + e.message, true)
  }
}

async function deleteHistory(runId) {
  if (!isAdmin.value) {
    setStatus('需要管理员权限才能删除历史记录。', true)
    return
  }
  if (!window.confirm(`删除运行 ${runId}？删除后不可恢复。`)) return
  try {
    await api('/api/runs/' + runId, { method: 'DELETE' })
    if (state.current?.run_id === runId) {
      stopPlay()
      state.current = null
      state.runs = {}
      state.frames = []
      state.orders = []
      state.selectedOrder = null
      state.explanation = null
      state.frameIndex = 0
    }
    await loadHistory()
    setStatus(`已删除运行 ${runId}。`)
  } catch (e) {
    setStatus('删除失败：' + e.message, true)
  }
}

function onAuthChanged(user) {
  state.authUser = user || null
}
function onOrderListClick(e) {
  const btn = e.target.closest('.order-btn')
  if (!btn) return
  void chooseOrder(Number(btn.dataset.order))
}

async function chooseOrder(oid) {
  state.selectedOrder = oid
  state.explanationLoading = true
  state.explanationError = ''
  state.explanation = null
  try {
    const data = await api(`/api/runs/${state.current.run_id}/explanations/${oid}`)
    state.explanation = data.attempts
  } catch (e) {
    state.explanationError = e.message
  } finally {
    state.explanationLoading = false
  }
}

async function loadHistory() {
  try {
    const rows = await api('/api/runs')
    state.history = rows || []
    state.historyLoaded = true
    state.historyError = ''
  } catch (e) {
    state.history = []
    state.historyLoaded = true
    state.historyError = e.message
  }
}
async function openHistory(runId) {
  try {
    const resp = await api('/api/runs/' + runId)
    state.seed = resp.seed
    state.epsilon = String(resp.epsilon)
    state.reassignOn = resp.strategy.endsWith('r')
    selectStrategy(baseStrategy(resp.strategy))
    state.runs = {}
    state.runKey = runKey()
    state.runs[resp.strategy] = resp
    state.current = resp
    await setCurrent(resp)
    setStatus(`已从历史记录打开 ${runId}（${resp.strategy} ${INFO[resp.strategy]?.name || ''}，种子 ${resp.seed}，ε ${resp.epsilon}）。`)
    window.scrollTo({ top: document.getElementById('resultsPanel').offsetTop - 18, behavior: 'smooth' })
  } catch (e) {
    setStatus('打开历史记录失败：' + e.message, true)
  }
}
async function onAdminRunCreated(runId) {
  await loadHistory()
  if (runId) await openHistory(runId)
}

function stopPlay() {
  if (state.timer) {
    clearInterval(state.timer)
    state.timer = null
  }
}
function setFrame(i) {
  if (!state.frames.length) return
  state.frameIndex = Math.max(0, Math.min(state.frames.length - 1, i))
}
function prevFrame() { stopPlay(); setFrame(state.frameIndex - 1) }
function nextFrame() { stopPlay(); setFrame(state.frameIndex + 1) }
function togglePlay() {
  if (state.timer) { stopPlay(); return }
  if (state.frames.length < 2) return
  if (state.frameIndex >= state.frames.length - 1) setFrame(0)
  const delay = Number(state.speed || 120)
  state.timer = setInterval(() => {
    if (state.frameIndex >= state.frames.length - 1) { stopPlay(); return }
    setFrame(state.frameIndex + 1)
  }, delay)
}
function onSpeedChange() {
  if (state.timer) { stopPlay(); togglePlay() }
}

function draw() {
  const c = canvasRef.value
  if (!c) return
  let ctx
  try { ctx = c.getContext('2d') } catch { return }
  if (!ctx) return
  const W = c.width
  const H = c.height
  const N = state.networkSize || 12
  const pad = 34
  const sx = (W - 2 * pad) / (N - 1)
  const sy = (H - 2 * pad) / (N - 1)
  const pos = (node) => [pad + (node % N) * sx, pad + Math.floor(node / N) * sy]
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = '#f8fbff'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#dbe5f1'
  ctx.lineWidth = 1
  for (let i = 0; i < N; i++) {
    ctx.beginPath(); ctx.moveTo(pad + i * sx, pad); ctx.lineTo(pad + i * sx, H - pad); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(pad, pad + i * sy); ctx.lineTo(W - pad, pad + i * sy); ctx.stroke()
  }
  if (!state.frames.length) {
    ctx.fillStyle = '#7b8ba0'; ctx.font = '18px Microsoft YaHei'; ctx.textAlign = 'center'
    ctx.fillText('运行后在这里看轨迹回放', W / 2, H / 2)
    return
  }
  ctx.textAlign = 'left'
  const f = state.frames[state.frameIndex]
  const statusMap = f.order_states || {}
  for (const o of state.orders) {
    const st = statusMap[String(o.order_id)]
    if (!st) continue
    const done = ['delivered', 'timed_out', 'cancelled'].includes(st)
    const [px, py] = pos(o.pickup_node)
    const [dx, dy] = pos(o.dropoff_node)
    ctx.globalAlpha = done ? 0.16 : 0.9
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill()
    ctx.fillStyle = st === 'delivered' ? '#10b981' : st === 'timed_out' ? '#c0394b' : '#3b82f6'
    ctx.beginPath(); ctx.arc(dx, dy, 3, 0, 7); ctx.fill()
    ctx.globalAlpha = 1
  }
  const rp = f.rider_positions || {}
  const rt = f.rider_targets || {}
  for (const key of Object.keys(rp)) {
    const rid = +key
    const [x, y] = pos(rp[key])
    const target = rt[key]
    if (target !== null && target !== undefined) {
      const [tx, ty] = pos(target)
      ctx.strokeStyle = 'rgba(31,111,235,.45)'; ctx.lineWidth = 1.7; ctx.setLineDash([4, 3])
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([])
    }
    const active = target !== null && target !== undefined
    ctx.fillStyle = active ? '#1f6feb' : '#8896a8'
    ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center'
    ctx.fillText(String(rid), x, y + 3.5)
    ctx.textAlign = 'left'
  }
}

async function setCurrent(resp) {
  stopPlay()
  state.current = resp
  state.frameError = ''
  try {
    const replay = await api(`/api/runs/${resp.run_id}/replay`)
    state.frames = replay.frames
    state.orders = replay.orders
    state.networkSize = replay.network_size
    state.frameIndex = 0
    state.selectedOrder = null
    state.explanation = null
    state.explanationError = ''
    draw()
    const pick = state.orders.find((o) => ['delivered', 'timed_out'].includes(o.state)) || state.orders[0]
    if (pick) await chooseOrder(pick.order_id)
  } catch (e) {
    state.frameError = e.message
    state.frames = []
  }
  state.runs[resp.strategy] = resp
}

async function runSelected() {
  if (state.busy) return
  stopPlay(); setBusy(true)
  const s = effectiveStrategy(state.strategy)
  try {
    ensureRunKey()
    setStatus(`正在运行 ${s} ${INFO[s].name}（种子 ${currentSeed()}，ε ${currentEps()}）…`)
    const resp = await postRun(s)
    state.runs[s] = resp
    await setCurrent(resp)
    await loadHistory()
    setStatus(`已完成：${s} ${INFO[s].name}。可以继续对比或切换策略。`)
  } catch (e) {
    setStatus('运行失败：' + e.message, true)
  } finally { setBusy(false) }
}

async function runCompare(auto = false) {
  if (state.busy) return
  stopPlay(); setBusy(true)
  const seed = currentSeed(); const eps = currentEps()
  const allNew = runKey() !== state.runKey
  if (allNew) { state.runs = {}; state.runKey = runKey() }
  try {
    const strats = activeStrategies()
    for (const s of strats) {
      setStatus(`正在同一种子/ε 下运行 ${s} ${INFO[s].name}（${strats.indexOf(s) + 1}/${strats.length}）…`)
      const resp = await postRun(s)
      state.runs[s] = resp
    }
    const pick = state.runs[effectiveStrategy(state.strategy)] || state.runs[strats[strats.length - 1]] || state.runs[strats[0]]
    await setCurrent(pick)
    await loadHistory()
    setStatus(`四策略对比完成（种子 ${seed}，ε ${eps}${apiReassignOn() ? '，已启用改派 S2r/S3r' : ''}）。点击对比表右侧“回放 / 解释”可切换任意策略。` + (auto ? '（页面打开时自动跑了一次）' : ''))
  } catch (e) {
    setStatus('对比运行失败：' + e.message, true)
  } finally { setBusy(false) }
}

function csvCell(v) { return '"' + String(v ?? '').replaceAll('"', '""') + '"' }
function downloadBlob(name, content, type) {
  const blob = new Blob([content], { type: type || 'application/octet-stream' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
async function downloadFrom(url, name) {
  const r = await fetch(url)
  if (!r.ok) {
    const e = await r.json().catch(() => ({}))
    throw new Error(e.detail || ('HTTP ' + r.status))
  }
  const blob = await r.blob()
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
function currentOrWarn() {
  if (!state.current) { setStatus('当前没有可导出的结果，请先运行一次。', true); return null }
  return state.current
}
async function exportMetricsCsv() {
  const c = currentOrWarn(); if (!c) return
  try { await downloadFrom(`/api/runs/${c.run_id}/export/metrics.csv`, c.run_id + '-metrics.csv'); setStatus(`已开始下载 ${c.run_id}-metrics.csv，请到浏览器下载目录查看。`) }
  catch (e) { setStatus('导出失败：' + e.message, true) }
}
async function exportMetricsJson() {
  const c = currentOrWarn(); if (!c) return
  try { await downloadFrom(`/api/runs/${c.run_id}/export/metrics.json`, c.run_id + '-metrics.json'); setStatus(`已开始下载 ${c.run_id}-metrics.json，请到浏览器下载目录查看。`) }
  catch (e) { setStatus('导出失败：' + e.message, true) }
}
async function exportReplayJson() {
  const c = currentOrWarn(); if (!c) return
  try { await downloadFrom(`/api/runs/${c.run_id}/export/replay.json`, c.run_id + '-replay.json'); setStatus(`已开始下载 ${c.run_id}-replay.json，请到浏览器下载目录查看。`) }
  catch (e) { setStatus('导出失败：' + e.message, true) }
}
async function exportFullJson() {
  const c = currentOrWarn(); if (!c) return
  try { await downloadFrom(`/api/runs/${c.run_id}/export/result.json`, c.run_id + '-result.json'); setStatus(`已开始下载 ${c.run_id}-result.json，请到浏览器下载目录查看。`) }
  catch (e) { setStatus('导出失败：' + e.message, true) }
}
async function exportExplainJson() {
  const c = currentOrWarn(); if (!c) return
  if (!state.selectedOrder) { setStatus('请先在订单列表点选一个订单，再导出理由。', true); return }
  try {
    const oid = state.selectedOrder
    await downloadFrom(`/api/runs/${c.run_id}/export/explanation/${oid}.json`, c.run_id + '-order-' + oid + '-reason.json')
    setStatus(`已开始下载 ${c.run_id}-order-${oid}-reason.json，请到浏览器下载目录查看。`)
  } catch (e) { setStatus('导出失败：' + e.message, true) }
}
function exportCompareCsv() {
  const avail = sortedRunStrategies()
  if (!avail.length) { setStatus('还没有对比结果，请先运行 S0–S3 对比。', true); return }
  const header = ['策略', '名称', '准时率K1', 'P95送达秒', '空驶率K4', '平均等餐秒K3', '超时单', '总订单', '交付', '取消', '未完成']
  const lines = [header.map(csvCell).join(',')]
  for (const s of avail) {
    const r = state.runs[s]; const m = r.metrics
    lines.push([s, INFO[s].name, pct(m.K1_on_time_rate), fmt(m.K2_p95_delivery_s, 1), pct(m.K4_empty_mileage_rate), m.K3_mean_positive_wait_s == null ? '' : fmt(m.K3_mean_positive_wait_s, 1), m.timed_out_count ?? '', m.total_orders ?? '', m.delivered_count ?? '', m.cancelled_count ?? '', m.unfinished_count ?? ''].map(csvCell).join(','))
  }
  downloadBlob(`compare-seed${currentSeed()}-eps${currentEps()}.csv`, '\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8')
  setStatus(`已开始下载 compare-seed${currentSeed()}-eps${currentEps()}.csv，请到浏览器下载目录查看。`)
}

watch(() => state.frameIndex, () => draw())
watch(() => state.frames, () => draw())
watch(() => state.orders, () => draw())
watch(() => state.networkSize, () => draw())

onMounted(async () => {
  try {
    const cfg = await api('/api/config')
    state.config = cfg
    if (cfg.seeds && cfg.seeds.length) state.seed = cfg.seeds[0]
    if (cfg.epsilons && cfg.epsilons.length) state.epsilon = String(cfg.epsilons[0])
    if (cfg.default_strategy && ['S0', 'S1', 'S2', 'S3'].includes(cfg.default_strategy)) state.strategy = cfg.default_strategy
    state.spacingM = Number(cfg.scenario?.spacing_m) || 120
    try {
      const me = await api('/api/auth/me')
      state.authUser = me.user || null
    } catch {
      state.authUser = null
    }
    selectStrategy(state.strategy)
    setStatus('已就绪：正在自动运行一次四策略对比，马上出结果…')
    draw()
    void loadHistory()
    await runCompare(true)
  } catch (e) {
    setStatus('初始化失败：' + e.message, true)
  }
})
</script>

<style>
:root{--navy:#172d4d;--ink:#172033;--muted:#697586;--line:#d9e0ea;--panel:#ffffff;--bg:#f4f6fa;--primary:#1f6feb;--primary-dark:#1558bd;--teal:#0e8c7d;--orange:#d9670f;--green:#138a4b;--red:#c0394b;--soft:#eef4fb}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 "Microsoft YaHei","Segoe UI",sans-serif}
.topbar{background:linear-gradient(110deg,#142847 0%,#1b3c66 60%,#185e75 100%);color:#fff;padding:22px 32px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:14px}.logo{width:46px;height:46px;border-radius:13px;background:#3ba7e8;display:grid;place-items:center;font-size:25px;font-weight:800;color:#0f2642}
.topbar h1{font-size:24px;margin:0;letter-spacing:.3px}.topbar p{margin:2px 0 0;color:#c5d9f1;font-size:13px}.scenario{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 14px;font-size:13px;color:#eaf4ff}
.wrap{max-width:1320px;margin:0 auto;padding:22px 28px 64px}.panel{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:22px 24px;margin-bottom:18px;box-shadow:0 5px 20px rgba(23,45,77,.045)}
h2{font-size:20px;margin:0 0 4px;color:var(--navy)}h3{font-size:15px;margin:0 0 10px;color:var(--navy)}.lead{color:var(--muted);margin:0 0 14px;font-size:13px}
.stepnum{display:inline-grid;place-items:center;width:27px;height:27px;border-radius:50%;background:var(--primary);color:#fff;font-weight:700;margin-right:8px;font-size:14px;vertical-align:2px}.stepnum.teal{background:var(--teal)}.stepnum.orange{background:var(--orange)}.stepnum.navy{background:var(--navy)}
.strategy-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0 16px}.strategy-option{position:relative;text-align:left;cursor:pointer;background:#f8fafc;border:1.5px solid var(--line);border-radius:12px;padding:14px 16px;font:inherit;color:var(--ink);transition:.15s}
.strategy-option:hover{border-color:#89b6ec;transform:translateY(-1px)}.strategy-option.active{border-color:var(--primary);background:#eaf3ff;box-shadow:0 0 0 2px rgba(31,111,235,.12)}.strategy-option .sid{font-size:20px;font-weight:800;color:var(--navy)}.strategy-option .sname{font-weight:700;margin-left:5px}.strategy-option .sdesc{display:block;color:var(--muted);font-size:12px;margin-top:2px}.strategy-option .mark{position:absolute;right:12px;top:13px;font-size:11px;color:#fff;padding:1px 8px;border-radius:10px;background:#8894a5}.strategy-option.active .mark{background:var(--primary)}
.params{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;padding-top:14px;border-top:1px solid #e9edf4}label.field{display:flex;flex-direction:column;gap:4px;color:var(--muted);font-size:12px}input,select{font:inherit;background:#fff;color:var(--ink);border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px}button{font:inherit;cursor:pointer;border-radius:9px;border:1px solid #c8d2e1;background:#fff;color:var(--ink);padding:9px 15px}button:hover{background:#f2f6fb}button:disabled{opacity:.5;cursor:wait}
.btn-primary{background:var(--primary);border-color:var(--primary);color:#fff;font-weight:700;padding:10px 18px}.btn-primary:hover{background:var(--primary-dark)}.btn-compare{background:var(--orange);border-color:var(--orange);color:#fff;font-weight:700;padding:10px 18px}.btn-compare:hover{background:#b9560b}.btn-small{padding:5px 10px;font-size:12px;border-radius:7px}
.statusline{margin-top:13px;padding:9px 12px;background:#f1f6fd;border-radius:9px;color:#36506e;font-size:13px;min-height:38px;display:flex;align-items:center}.statusline.error{background:#fdf0f2;color:var(--red)}
.section-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}.badge{font-size:12px;background:#e7f1ff;color:#1e5aa8;border-radius:999px;padding:3px 10px;font-weight:600}.verdict{background:#eef8f2;border:1px solid #b5e0c7;color:#145a35;border-radius:10px;padding:10px 14px;margin:12px 0;font-size:15px;font-weight:600}.verdict.warn{background:#fff6e8;border-color:#f3d6a4;color:#7b4700}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:12px 0}.card{border:1px solid var(--line);border-radius:12px;padding:13px 16px;background:#fbfdff}.card .k{color:var(--muted);font-size:12px;display:flex;align-items:center;gap:5px}.card .k b{background:#e8eef7;color:#405877;font-size:10px;border-radius:5px;padding:1px 5px}.card .v{font-size:26px;font-weight:800;color:var(--navy);line-height:1.35}.card .sub{font-size:12px;color:var(--muted)}
details{border-top:1px solid #edf1f6;margin-top:6px;padding-top:9px}summary{cursor:pointer;color:#1e5aa8;font-size:13px;font-weight:600}.detailtable{width:100%;border-collapse:collapse;margin-top:9px;font-size:13px}.detailtable td{padding:6px 8px;border-bottom:1px solid #edf1f6}.detailtable td:first-child{color:var(--muted);width:44%}.detailtable td:last-child{font-weight:600}
table.compare{width:100%;border-collapse:collapse;font-size:13px}table.compare th{text-align:right;color:var(--muted);font-weight:600;padding:9px 8px;border-bottom:2px solid #e3eaf2;white-space:nowrap}table.compare th:first-child,table.compare td:first-child{text-align:left}table.compare td{padding:10px 8px;border-bottom:1px solid #edf1f6;text-align:right;font-variant-numeric:tabular-nums}table.compare tr.row{cursor:default}table.compare tr.row:hover{background:#f8fbff}table.compare td.strat{font-weight:700;color:var(--navy)}table.compare .best{color:var(--green);font-weight:800}table.compare .state-name{font-size:11px;color:var(--muted);display:block;font-weight:400}.emptyhint{background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:18px;text-align:center;color:var(--muted)}.legendnote{font-size:12px;color:var(--muted);margin-top:8px}
.replay-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(310px,1fr);gap:22px}.canvas-box{position:relative}canvas{width:100%;height:auto;display:block;background:#f8fbff;border:1px solid var(--line);border-radius:12px}.legend{display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:8px}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}
.timeline{margin-top:11px}.timerow{display:flex;align-items:center;gap:9px}.timerow input[type=range]{flex:1;padding:0;border:0;accent-color:var(--primary)}.timebig{font-size:17px;font-weight:800;color:var(--navy);font-variant-numeric:tabular-nums}.frameinfo{margin-top:8px;background:#f1f5fa;border-radius:8px;padding:8px 10px;font-size:12px;color:#42536b;min-height:36px}
.orderpanel{border-left:1px solid #edf1f6;padding-left:20px;min-width:0}.explainhead{font-size:15px;font-weight:700;color:var(--navy);margin-bottom:8px}.orders{max-height:225px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:4px;background:#fbfdff;margin-bottom:13px}.order-btn{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;border:0;border-bottom:1px solid #eef2f7;border-radius:0;background:transparent;padding:6px 8px;font-size:12px}.order-btn:last-child{border-bottom:0}.order-btn:hover{background:#eef5ff}.order-btn.selected{background:#dcecff;font-weight:700}.order-btn .st{font-size:11px;color:var(--muted);font-weight:400}.st.delivered{color:var(--green)}.st.timed_out{color:var(--red)}.st.cancelled{color:#7b8797}
.attempt{border:1px solid var(--line);border-radius:10px;padding:11px 12px;margin-bottom:9px;background:#fbfdff}.attempt .atitle{font-weight:700;color:var(--navy);font-size:13px;margin-bottom:7px}.attempt .reason{font-size:12px;color:var(--muted);margin-bottom:8px}.costgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.costitem{background:#f1f6fb;border-radius:7px;padding:6px 8px}.costitem .ck{font-size:11px;color:var(--muted)}.costitem .cv{font-size:13px;font-weight:700;color:var(--navy)}.explain-empty{font-size:12px;color:var(--muted);padding:11px;background:#f8fafc;border-radius:8px}
.exportbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:10px;padding-top:11px;border-top:1px solid #edf1f6;font-size:12px;color:var(--muted)}.exportbar button{font-size:12px;padding:5px 10px;border-radius:7px;background:#f8fbff}.exportbar button:hover{border-color:var(--primary);color:#1e5aa8}.export-hint{font-size:12px;color:var(--muted);margin-top:7px}
.history-list{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.history-item{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid var(--line);border-radius:9px;padding:8px 11px;background:#fbfdff;font-size:12px}.history-item .hmain{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.history-item .hid{font-weight:700;color:var(--navy)}.history-item .hmeta{color:var(--muted)}.history-item .hk1{font-weight:700;color:var(--green)}.history-empty{font-size:12px;color:var(--muted);padding:10px;background:#f8fafc;border-radius:8px}
.foot{color:var(--muted);font-size:12px;text-align:center;margin-top:22px}.muted{color:var(--muted)}.mono{font-variant-numeric:tabular-nums}
.view-switch{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.view-switch .active{background:var(--primary);border-color:var(--primary);color:#fff;font-weight:700}
.subject-line{margin:6px 0 12px;padding:8px 12px;background:#f1f6fd;border:1px solid #d5e2f3;border-radius:9px;color:#2f4d6e;font-size:13px}.subject-line b{color:var(--navy)}
.history-admin-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 9px;font-size:12px;color:var(--muted)}.history-admin-bar a{text-decoration:none;color:var(--primary);border:1px solid #c7d8ee;border-radius:7px;padding:3px 8px;background:#f8fbff}.history-list{max-height:420px;overflow:auto}.history-item{flex-wrap:wrap}.history-actions{display:flex;gap:6px;flex-wrap:wrap}.history-item .hname{font-weight:700;color:var(--navy);background:#fff4db;border-radius:6px;padding:1px 6px}.history-item .danger{color:var(--red);border-color:#e8bcc4}
@media(max-width:1050px){.strategy-grid{grid-template-columns:repeat(2,1fr)}.cards{grid-template-columns:repeat(2,1fr)}.replay-grid{grid-template-columns:1fr}.orderpanel{border-left:0;padding-left:0;border-top:1px solid #edf1f6;padding-top:15px}}
@media(max-width:640px){.wrap{padding:14px}.panel{padding:17px}.topbar{padding:18px}.strategy-grid,.cards,.history-list{grid-template-columns:1fr}}
</style>
