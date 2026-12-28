import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BusinessAdmin from '../src/components/BusinessAdmin.vue'

describe('BusinessAdmin', () => {
  let currentUser
  let users
  let customers
  let orders
  let nextUserId
  let nextOrderId

  beforeEach(() => {
    currentUser = null
    nextUserId = 3
    nextOrderId = 1
    users = [
      { id: 1, username: 'admin', display_name: '系统管理员', phone: '', role: 'admin', active: true, order_count: 0 },
      { id: 2, username: 'alice', display_name: 'Alice', phone: '13800000000', role: 'customer', active: true, order_count: 0 },
    ]
    customers = [users[1]]
    orders = []

    const ok = (data) => ({ ok: true, status: 200, json: async () => data })
    global.fetch = vi.fn(async (url, options = {}) => {
      const method = (options.method || 'GET').toUpperCase()
      if (url === '/api/auth/me') {
        return ok({ user: currentUser })
      }
      if (url === '/api/auth/login' && method === 'POST') {
        const body = JSON.parse(options.body || '{}')
        if (body.username === 'admin' && body.password === 'admin123') {
          currentUser = users[0]
          return ok({ user: currentUser })
        }
        return { ok: false, status: 401, json: async () => ({ detail: '用户名或密码错误' }) }
      }
      if (url === '/api/auth/logout') {
        currentUser = null
        return ok({ ok: true })
      }
      if (url === '/api/users' && method === 'GET') return ok([...users])
      if (url === '/api/users' && method === 'POST') {
        const body = JSON.parse(options.body || '{}')
        const user = { id: nextUserId++, ...body, order_count: 0 }
        users.push(user)
        if (user.role === 'customer') customers.push(user)
        return ok(user)
      }
      if (url === '/api/customers' && method === 'GET') return ok([...customers])
      if (url === '/api/orders' && method === 'GET') return ok([...orders])
      if (url === '/api/orders' && method === 'POST') {
        const body = JSON.parse(options.body || '{}')
        const customer = customers.find((c) => c.id === body.customer_id) || customers[0]
        const order = { id: nextOrderId++, ...body, customer_name: customer.display_name }
        orders.push(order)
        return ok(order)
      }
      if (url === '/api/orders/dispatch' && method === 'POST') {
        const pending = orders.filter((o) => o.status === 'pending')
        pending.forEach((o) => { o.status = 'delivered' })
        return ok({ run: { run_id: 'run-0001' }, order_ids: pending.map((o) => o.id) })
      }
      return { ok: false, status: 404, json: async () => ({ detail: 'not found' }) }
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('logs in, creates a user and an order', async () => {
    const wrapper = mount(BusinessAdmin)
    await flushPromises()
    expect(wrapper.find('#adminPanel').text()).toContain('首次登录')

    await wrapper.find('input[autocomplete="username"]').setValue('admin')
    await wrapper.find('input[type="password"]').setValue('admin123')
    await wrapper.findAll('button').find((b) => b.text() === '登录').trigger('click')
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.text()).toContain('当前：'))
    expect(wrapper.text()).toContain('系统管理员')
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)

    const userForm = wrapper.find('form.admin-form')
    const userInputs = userForm.findAll('input')
    await userInputs[0].setValue('bob')
    await userInputs[1].setValue('Bob')
    await userInputs[2].setValue('13900000000')
    await userInputs[3].setValue('secret1')
    await userForm.trigger('submit')
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.text()).toContain('bob'))

    await wrapper.findAll('.tab-btn').find((b) => b.text().includes('订单管理')).trigger('click')
    const orderForm = wrapper.find('form.admin-form')
    const orderInputs = orderForm.findAll('input')
    await orderInputs[4].setValue('测试订单')
    await orderForm.trigger('submit')
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.text()).toContain('测试订单'))
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)

    await wrapper.findAll('button').find((b) => b.text().includes('派单（')).trigger('click')
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.emitted('run-created')).toBeTruthy())
    expect(wrapper.emitted('run-created')[0]).toEqual(['run-0001'])
    await vi.waitFor(() => expect(wrapper.text()).toContain('已送达'))
  })
})
