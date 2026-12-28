<template>
  <section class="panel" id="batchPanel">
    <div class="section-head">
      <h2><span class="stepnum teal">7</span>批量实验：多种子 / ε 扫描</h2>
      <span v-if="config" class="badge">当前配置：{{ config.name }} · {{ config.scenario.network_size }}×{{ config.scenario.network_size }} 路网</span>
    </div>
    <p class="lead">后台线程按 seed → ε → 策略批量运行；页面自动轮询进度。任务只保存在当前服务进程内，重启服务后丢失；大规模长任务仍可用命令行归档。</p>
    <div v-if="error" class="batch-error" role="alert">{{ error }}</div>

    <div class="batch-grid">
      <form class="batch-form" @submit.prevent="start">
        <h3>运行参数</h3>
        <div class="batch-strategies">
          <label v-for="s in availableStrategies" :key="s" class="check">
            <input v-model="selectedStrategies" type="checkbox" :value="s" /> {{ s }}
          </label>
        </div>
        <label class="field">种子（逗号/空格分隔）<input v-model.trim="seedText" placeholder="101, 102" /></label>
        <label class="field">ε（逗号/空格分隔）<input v-model.trim="epsText" placeholder="0.1, 0.2" /></label>
        <div class="batch-actions">
          <button class="btn-primary" type="submit" :disabled="busy || running">开始批量实验</button>
          <span v-if="job" class="muted">任务 {{ job.job_id }}</span>
        </div>
        <p v-if="config" class="muted">默认提交量：{{ parsedSpecCount }} 次（{{ selectedStrategies.length }} 策略 × 种子 × ε）；上限 {{ job?.max_runs || 200 }} 次。</p>
      </form>

      <div class="batch-progress">
        <h3>运行进度</h3>
        <template v-if="job">
          <div class="progress-label">
            <b>{{ statusLabel(job.status) }}</b>
            <span>{{ job.completed }} / {{ job.total }}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" :style="{ width: progressPct + '%' }" /></div>
          <div v-if="lastRunLine" class="last-run">{{ lastRunLine }}</div>
          <div v-if="job.error" class="batch-error">{{ job.error }}</div>
          <div v-if="job.status === 'done'" class="batch-actions">
            <a class="btn-small" :href="`/api/batch/jobs/${job.job_id}/export.json`" download>下载完整 JSON</a>
            <a class="btn-small" :href="`/api/batch/jobs/${job.job_id}/export.csv`" download>下载汇总 CSV</a>
          </div>
          <p v-if="job.status === 'done' && job.results" class="muted">
            总耗时约 {{ Number(job.results.total_wall_time_s || 0).toFixed(1) }} 秒；当前为 {{ job.spec.strategies.join('/') }}，seeds {{ job.spec.seeds.join(', ') }}，ε {{ job.spec.epsilons.join(', ') }}。
          </p>
        </template>
        <div v-else class="batch-empty">提交后这里显示进度；完成后在下方显示汇总表。</div>
      </div>
    </div>

    <div v-if="job && job.status === 'done' && job.results" class="batch-results">
      <h3>结果汇总（均值 ± 95% CI）</h3>
      <div class="batch-table-wrap">
        <table class="batch-table">
          <thead>
            <tr><th>ε</th><th>策略</th><th>n</th><th>K1 准时率</th><th>P95 送达(s)</th><th>K3 等餐(s)</th><th>K4 空驶率</th></tr>
          </thead>
          <tbody>
            <tr v-for="row in job.results.summary_table" :key="`${row.epsilon}|${row.strategy}`">
              <td>{{ row.epsilon }}</td>
              <td>{{ row.strategy }}</td>
              <td>{{ row.n }}</td>
              <td>{{ metricText(row, 'K1_on_time_rate', true) }}</td>
              <td>{{ metricText(row, 'K2_p95_delivery_s') }}</td>
              <td>{{ metricText(row, 'K3_mean_positive_wait_s') }}</td>
              <td>{{ metricText(row, 'K4_empty_mileage_rate', true) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const config = ref(null)
const availableStrategies = ref(['S0', 'S1', 'S2', 'S3'])
const selectedStrategies = ref(['S0', 'S1', 'S2', 'S3'])
const seedText = ref('101, 102')
const epsText = ref('0.1')
const job = ref(null)
const busy = ref(false)
const error = ref('')
let pollTimer = null

const STATUS_LABELS = { queued: '排队中', running: '运行中', done: '完成', failed: '失败' }
const statusLabel = (s) => STATUS_LABELS[s] || s || '—'
const running = computed(() => ['queued', 'running'].includes(job.value?.status))
const progressPct = computed(() => {
  if (!job.value || !job.value.total) return 0
  return Math.min(100, Math.round((job.value.completed / job.value.total) * 100))
})
const lastRunLine = computed(() => {
  const r = job.value?.last_run
  if (!r) return ''
  const m = r.metrics || {}
  const k1 = m.K1_on_time_rate == null ? '—' : pct(m.K1_on_time_rate, 1)
  const p95 = m.K2_p95_delivery_s == null ? '—' : Number(m.K2_p95_delivery_s).toFixed(1) + 's'
  return `最近完成：${r.strategy} · 种子 ${r.seed} · ε ${r.epsilon} · K1 ${k1} · P95 ${p95}`
})
const parsedSpecCount = computed(() => {
  const seeds = seedText.value.split(/[\s,]+/).filter(Boolean)
  const eps = epsText.value.split(/[\s,]+/).filter(Boolean)
  return selectedStrategies.value.length * seeds.length * eps.length
})

const fmt = (v, d = 1) => (v === null || v === undefined || Number.isNaN(Number(v))) ? '—' : Number(v).toFixed(d)
const pct = (v, d = 1) => (v === null || v === undefined) ? '—' : (Number(v) * 100).toFixed(d) + '%'
function metricText(row, metric, percent = false) {
  const m = row?.metrics?.[metric]
  if (!m || m.mean === null || m.mean === undefined) return '—'
  const mean = Number(m.mean)
  const ci = m.ci95_half === null || m.ci95_half === undefined ? null : Number(m.ci95_half)
  if (percent) {
    return `${(mean * 100).toFixed(2)}%${ci === null ? '' : ` ± ${(ci * 100).toFixed(2)}pp`}`
  }
  return `${mean.toFixed(1)}${ci === null ? '' : ` ± ${ci.toFixed(1)}`}`
}

async function request(path, options = {}) {
  const response = await fetch(path, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || ('HTTP ' + response.status))
  return data
}

function stopPoll() {
  if (pollTimer) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
}

function schedulePoll(jobId) {
  stopPoll()
  pollTimer = setTimeout(async () => {
    try {
      const data = await request(`/api/batch/jobs/${jobId}`)
      job.value = data
      if (['queued', 'running'].includes(data.status)) schedulePoll(jobId)
    } catch (e) {
      error.value = e.message
    }
  }, 800)
}

function parseSeeds() {
  const values = seedText.value.split(/[\s,]+/).filter(Boolean).map(Number)
  if (!values.length || values.some((v) => !Number.isInteger(v))) {
    throw new Error('种子必须是非空整数列表')
  }
  return values
}
function parseEpsilons() {
  const values = epsText.value.split(/[\s,]+/).filter(Boolean).map(Number)
  if (!values.length || values.some((v) => !Number.isFinite(v) || v < 0)) {
    throw new Error('ε 必须是非空、非负数值列表')
  }
  return values
}

async function start() {
  error.value = ''
  stopPoll()
  try {
    if (!selectedStrategies.value.length) throw new Error('至少选择一个策略')
    const strategies = [...selectedStrategies.value]
    const seeds = parseSeeds()
    const epsilons = parseEpsilons()
    busy.value = true
    const data = await request('/api/batch/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ strategies, seeds, epsilons }),
    })
    job.value = data
    if (['queued', 'running'].includes(data.status)) schedulePoll(data.job_id)
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

async function resumeLatest() {
  try {
    const jobs = await request('/api/batch/jobs')
    if (!Array.isArray(jobs) || !jobs.length) return
    const latest = await request(`/api/batch/jobs/${jobs[0].job_id}`)
    job.value = latest
    if (latest.spec) {
      selectedStrategies.value = latest.spec.strategies.filter((s) => availableStrategies.value.includes(s))
      seedText.value = latest.spec.seeds.join(', ')
      epsText.value = latest.spec.epsilons.join(', ')
    }
    if (['queued', 'running'].includes(latest.status)) schedulePoll(latest.job_id)
  } catch {
    /* 旧任务不存在或服务重启后忽略 */
  }
}

onMounted(async () => {
  try {
    const cfg = await request('/api/config')
    config.value = cfg
    if (Array.isArray(cfg.strategies) && cfg.strategies.length) {
      availableStrategies.value = cfg.strategies
      selectedStrategies.value = [...cfg.strategies]
    }
    if (Array.isArray(cfg.seeds) && cfg.seeds.length) seedText.value = cfg.seeds.join(', ')
    if (Array.isArray(cfg.epsilons) && cfg.epsilons.length) epsText.value = cfg.epsilons.join(', ')
  } catch (e) {
    error.value = '读取当前配置失败：' + e.message
  }
  await resumeLatest()
})

onBeforeUnmount(stopPoll)
</script>

<style scoped>
.batch-grid { display: grid; grid-template-columns: 330px minmax(0, 1fr); gap: 16px; align-items: start; }
.batch-form, .batch-progress { background: #f8fafc; border: 1px solid var(--line); border-radius: 12px; padding: 14px; }
.batch-form { display: flex; flex-direction: column; gap: 10px; }
.batch-form h3, .batch-progress h3, .batch-results h3 { margin: 0 0 2px; }
.batch-form .field { font-size: 12px; color: var(--muted); }
.batch-form input { width: 100%; }
.batch-strategies { display: flex; flex-wrap: wrap; gap: 12px; }
.check { display: flex; align-items: center; gap: 4px; font-size: 13px; }
.check input { width: auto; }
.batch-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.batch-error { background: #fdf0f2; color: var(--red); border: 1px solid #f0c9d0; border-radius: 9px; padding: 9px 12px; margin-bottom: 10px; font-size: 13px; }
.progress-label { display: flex; justify-content: space-between; align-items: center; margin-bottom: 7px; }
.progress-track { height: 12px; border-radius: 999px; background: #e5edf7; overflow: hidden; }
.progress-fill { height: 100%; background: linear-gradient(90deg, var(--teal), var(--primary)); transition: width .25s; }
.last-run { margin-top: 10px; color: var(--navy); font-size: 12.5px; }
.batch-empty { color: var(--muted); font-size: 13px; padding: 12px 0; }
.batch-results { margin-top: 16px; }
.batch-table-wrap { overflow: auto; border: 1px solid var(--line); border-radius: 10px; background: #fff; }
.batch-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.batch-table th { background: #eef4fb; color: var(--navy); text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.batch-table td { padding: 8px 10px; border-bottom: 1px solid #edf1f6; }
.batch-table tr:last-child td { border-bottom: 0; }
@media (max-width: 980px) {
  .batch-grid { grid-template-columns: 1fr; }
}
</style>
