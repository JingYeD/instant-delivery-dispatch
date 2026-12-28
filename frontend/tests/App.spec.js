import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App.vue'
import BusinessAdmin from '../src/components/BusinessAdmin.vue'

function metrics(patch = {}) {
  return {
    K1_on_time_rate: 1.0,
    K2_p95_delivery_s: 800,
    K3_mean_positive_wait_s: 5,
    K4_empty_mileage_rate: 0.3,
    K5_regional_gini: 0.1,
    K6_mean_reassignment: 0,
    K7_timeout_attribution_counts: { meal_delay: 0, capacity_shortage: 0, decision_error: 0 },
    K7_timeout_attribution_shares: { meal_delay: 0, capacity_shortage: 0, decision_error: 0 },
    K8_max_decision_s: 0.01,
    delivered_count: 20,
    timed_out_count: 0,
    on_time_count: 20,
    cancelled_count: 0,
    unfinished_count: 0,
    total_orders: 20,
    avg_delivery_s: 400,
    total_distance_m: 10000,
    empty_distance_m: 3000,
    ...patch,
  }
}

function frame(time, kind, orderId, riderId) {
  return {
    index: 0,
    time,
    kind,
    order_id: orderId,
    rider_id: riderId,
    order_states: { '1': 'delivered' },
    rider_positions: { '0': 0 },
    rider_targets: { '0': 1 },
  }
}

function run(strategy, runId) {
  return {
    run_id: runId,
    created_at: '2026-12-28T00:00:00+08:00',
    strategy,
    seed: 101,
    epsilon: 0.1,
    end_time: 100,
    event_count: 2,
    decision_count: 1,
    k1: 1.0,
    metrics: metrics(),
  }
}

describe('Vue dashboard', () => {
  let runs

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = () => null
    runs = new Map()
    global.fetch = vi.fn(async (url, opts = {}) => {
      const method = (opts.method || 'GET').toUpperCase()
      if (url === '/api/auth/me') {
        return { ok: true, status: 200, json: async () => ({ user: null }) }
      }
      if (url === '/api/config') {
        return {
          ok: true, status: 200,
          json: async () => ({
            name: 'smoke', strategies: ['S0', 'S1', 'S2', 'S3'], default_strategy: 'S3',
            seeds: [101], epsilons: [0.1],
            scenario: { network_size: 12, riders: 4, horizon_s: 600 },
          }),
        }
      }
      if (url === '/api/runs' && method === 'POST') {
        const body = JSON.parse(opts.body || '{}')
        const runId = `run-${String(runs.size + 1).padStart(4, '0')}`
        const created = run(body.strategy, runId)
        runs.set(runId, created)
        return { ok: true, status: 200, json: async () => created }
      }
      if (url === '/api/runs' && method === 'GET') {
        return {
          ok: true, status: 200,
          json: async () => Array.from(runs.values()).map((r) => ({
            run_id: r.run_id, created_at: r.created_at, strategy: r.strategy,
            seed: r.seed, epsilon: r.epsilon, k1: r.k1,
          })),
        }
      }
      const explanationMatch = url.match(/^\/api\/runs\/([^/]+)\/explanations\/(\d+)$/)
      if (explanationMatch) {
        return {
          ok: true, status: 200,
          json: async () => ({
            run_id: explanationMatch[1], order_id: Number(explanationMatch[2]),
            attempts: [{
              time: 10, strategy: 'S3', rider_id: 0, pickup_index: 0, dropoff_index: 1,
              reason: 'greedy', score: 0.1,
              breakdown: { mileage_m: 100, slack_loss_s: 0, waiting_delta_s: 0, sla_penalty_s: 0 },
              candidates_considered: 1,
            }],
          }),
        }
      }
      const replayMatch = url.match(/^\/api\/runs\/([^/]+)\/replay$/)
      if (replayMatch) {
        return {
          ok: true, status: 200,
          json: async () => ({
            run_id: replayMatch[1], network_size: 12, order_count: 1, total_frames: 2, truncated: false,
            orders: [{ order_id: 1, pickup_node: 0, dropoff_node: 1, created_at: 0, promised_at: 100, state: 'delivered' }],
            frames: [frame(0, 'order_arrived', 1, null), frame(10, 'order_delivered', 1, 0)],
          }),
        }
      }
      return { ok: false, status: 404, json: async () => ({ detail: 'not found' }) }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('auto-runs four strategies and renders results, replay, explanation and history', async () => {
    const wrapper = mount(App)
    await flushPromises()
    await vi.waitFor(() => {
      expect(wrapper.find('#status').text()).toContain('四策略对比完成')
    })
    await flushPromises()

    expect(wrapper.findAll('.strategy-option')).toHaveLength(4)
    expect(wrapper.findAll('#cards .card')).toHaveLength(4)
    expect(wrapper.findAll('#compareBody tr')).toHaveLength(4)
    expect(wrapper.find('#runTag').text()).toContain('run-0004')
    expect(wrapper.find('#runTag').text()).toContain('S3')
    expect(wrapper.find('#replaySubject').text()).toContain('run-0004')
    expect(wrapper.find('#replaySubject').text()).toContain('S3')
    expect(wrapper.find('#compareSubject').text()).toContain('种子 101')
    expect(wrapper.find('#compareSubject').text()).toContain('ε 0.1')
    expect(wrapper.findAll('.history-item').length).toBeGreaterThanOrEqual(4)
    expect(wrapper.find('.history-item').text()).toContain('2026')
    expect(wrapper.find('.rename-history').exists()).toBe(false)
    expect(wrapper.find('#explainOut .attempt').exists()).toBe(true)
    expect(wrapper.find('#orderList .order-btn').exists()).toBe(true)
    expect(wrapper.find('#verdict').text()).toContain('准时率')

    wrapper.findComponent(BusinessAdmin).vm.$emit('auth-changed', { role: 'admin', display_name: '管理员' })
    await flushPromises()
    expect(wrapper.find('.rename-history').exists()).toBe(true)
    expect(wrapper.find('.delete-history').exists()).toBe(true)

    const reassign = wrapper.find('#reassignToggle')
    await reassign.setValue(true)
    expect(wrapper.find('#runBtn').text()).toContain('S3r')
    expect(wrapper.find('#compareBtn').text()).toContain('S2r/S3r')
    expect(wrapper.findAll('#compareBody tr')).toHaveLength(0)
  })
})
