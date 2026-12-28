import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BatchPanel from '../src/components/BatchPanel.vue'

function job(overrides = {}) {
  return {
    job_id: 'batch-test',
    status: 'queued',
    total: 8,
    completed: 0,
    max_runs: 200,
    spec: { strategies: ['S0', 'S1', 'S2', 'S3'], seeds: [101, 102], epsilons: [0.1] },
    created_at: '2026-12-28T00:00:00+00:00',
    started_at: null,
    finished_at: null,
    error: null,
    last_run: null,
    results: null,
    ...overrides,
  }
}

describe('BatchPanel', () => {
  beforeEach(() => {
    const ok = (data) => ({ ok: true, status: 200, json: async () => data })
    let current = null
    let pollCount = 0
    global.fetch = vi.fn(async (url, options = {}) => {
      const method = (options.method || 'GET').toUpperCase()
      if (url === '/api/config') {
        return ok({
          name: 'smoke', strategies: ['S0', 'S1', 'S2', 'S3'], seeds: [101, 102], epsilons: [0.1],
          scenario: { network_size: 12, riders: 4, horizon_s: 600 },
        })
      }
      if (url === '/api/batch/jobs' && method === 'GET') return ok(current ? [current] : [])
      if (url === '/api/batch/jobs' && method === 'POST') {
        current = job({ status: 'running' })
        return ok(current)
      }
      if (url === '/api/batch/jobs/batch-test') {
        pollCount += 1
        if (pollCount === 1) return ok(current)
        current = job({
          status: 'done', completed: 8, started_at: '2026-12-28T00:00:01+00:00', finished_at: '2026-12-28T00:00:10+00:00',
          last_run: { strategy: 'S3', seed: 102, epsilon: 0.1, metrics: { K1_on_time_rate: 1, K2_p95_delivery_s: 800 } },
          results: {
            summaries: [], aggregate: [], effects: [], total_wall_time_s: 9,
            summary_table: [
              { epsilon: 0.1, strategy: 'S0', n: 2, metrics: { K1_on_time_rate: { mean: 0.99, ci95_half: 0.01 }, K2_p95_delivery_s: { mean: 900, ci95_half: 10 }, K3_mean_positive_wait_s: { mean: 5, ci95_half: 1 }, K4_empty_mileage_rate: { mean: 0.11, ci95_half: 0.01 } } },
            ],
          },
        })
        return ok(current)
      }
      return { ok: false, status: 404, json: async () => ({ detail: 'not found' }) }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('loads defaults, submits a batch and renders the summary table', async () => {
    const wrapper = mount(BatchPanel)
    await flushPromises()
    expect(wrapper.find('#batchPanel').text()).toContain('当前配置：smoke')
    expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(true)
    expect(wrapper.text()).toContain('8 次')

    await wrapper.find('form.batch-form').trigger('submit')
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.text()).toContain('完成'), { timeout: 4000 })
    expect(wrapper.text()).toContain('batch-test')
    expect(wrapper.findAll('.batch-table tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('99.00%')
    expect(wrapper.find('a[href$="export.json"]').exists()).toBe(true)
  })
})
