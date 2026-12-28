<template>
  <section class="panel" id="adminPanel">
    <h2><span class="stepnum navy">6</span>业务后台：用户管理 / 订单 CRUD</h2>
    <p class="lead">本地 SQLite 持久化；默认管理员 <b>admin / admin123</b>（可用 DISPATCH_ADMIN_PASSWORD 覆盖）。登录后管理用户与订单；customer 账号仅作为订单客户。</p>
    <div v-if="error" class="admin-error" role="alert">{{ error }}</div>

    <div v-if="!user" class="login-box">
      <label class="field">用户名<input v-model.trim="loginForm.username" autocomplete="username" /></label>
      <label class="field">密码<input v-model="loginForm.password" type="password" autocomplete="current-password" @keyup.enter="login" /></label>
      <button class="btn-primary" :disabled="busy" @click="login">登录</button>
      <span class="muted">首次登录：admin / admin123</span>
    </div>

    <div v-else>
      <div class="admin-bar">
        <span>当前：<b>{{ user.display_name }}</b>（{{ roleLabel(user.role) }}）</span>
        <button class="btn-small" :disabled="busy" @click="refreshAll">刷新</button>
        <button class="btn-small" @click="logout">退出登录</button>
      </div>
      <div v-if="!isStaff" class="admin-error">当前账号为 customer，无后台管理权限。</div>
      <template v-else>
        <div class="admin-tabs">
          <button v-if="isAdmin" :class="['tab-btn', { active: tab === 'users' }]" @click="tab = 'users'">用户管理</button>
          <button :class="['tab-btn', { active: tab === 'orders' }]" @click="tab = 'orders'">订单管理</button>
        </div>

        <div v-if="tab === 'orders'" class="dispatch-bar">
          <label class="field">派单策略
            <select v-model="dispatchStrategy">
              <option v-for="s in ['S0', 'S1', 'S2', 'S3']" :key="s" :value="s">{{ s }}</option>
            </select>
          </label>
          <button class="btn-primary" :disabled="busy || !pendingOrders.length" @click="dispatchOrders">
            派单（{{ pendingOrders.length }} 张 pending）
          </button>
          <span v-if="dispatchMessage" class="dispatch-ok">{{ dispatchMessage }}</span>
          <span class="muted">用台账 pending 订单替换本次仿真订单流，完成后打开结果。</span>
        </div>

        <div v-if="isAdmin && tab === 'users'" class="admin-grid">
          <form class="admin-form" @submit.prevent="saveUser">
            <h3>{{ userForm.id ? `编辑用户 #${userForm.id}` : '新建用户' }}</h3>
            <label class="field">用户名<input v-model.trim="userForm.username" autocomplete="off" /></label>
            <label class="field">显示名<input v-model.trim="userForm.display_name" /></label>
            <label class="field">手机<input v-model.trim="userForm.phone" /></label>
            <label class="field">角色
              <select v-model="userForm.role">
                <option value="customer">customer 客户</option>
                <option value="dispatcher">dispatcher 调度员</option>
                <option value="admin">admin 管理员</option>
              </select>
            </label>
            <label class="field">{{ userForm.id ? '新密码（留空不改）' : '初始密码' }}<input v-model="userForm.password" type="password" autocomplete="new-password" /></label>
            <label class="checkline"><input v-model="userForm.active" type="checkbox" /> 启用该账号</label>
            <div class="form-actions">
              <button class="btn-primary" type="submit" :disabled="busy">{{ userForm.id ? '保存用户' : '创建用户' }}</button>
              <button type="button" @click="resetUserForm">重置</button>
            </div>
          </form>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>ID</th><th>用户名</th><th>显示名</th><th>角色</th><th>手机</th><th>状态</th><th>订单数</th><th>操作</th></tr></thead>
              <tbody>
                <tr v-for="u in users" :key="u.id">
                  <td>{{ u.id }}</td>
                  <td>{{ u.username }}</td>
                  <td>{{ u.display_name }}</td>
                  <td>{{ roleLabel(u.role) }}</td>
                  <td>{{ u.phone || '—' }}</td>
                  <td><span :class="['state-pill', u.active ? 'on' : 'off']">{{ u.active ? '启用' : '停用' }}</span></td>
                  <td>{{ u.order_count ?? 0 }}</td>
                  <td class="row-actions">
                    <button class="btn-small" @click="editUser(u)">编辑</button>
                    <button class="btn-small danger" @click="deleteUser(u)">删除</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else-if="tab === 'orders'" class="admin-grid">
          <form class="admin-form" @submit.prevent="saveOrder">
            <h3>{{ orderForm.id ? `编辑订单 #${orderForm.id}` : '新建订单' }}</h3>
            <label class="field">客户
              <select v-model.number="orderForm.customer_id">
                <option :value="null" disabled>请选择 customer 用户</option>
                <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.display_name }} · {{ c.username }} #{{ c.id }}</option>
              </select>
            </label>
            <div class="two-fields">
              <label class="field">取货节点<input v-model.number="orderForm.pickup_node" type="number" min="0" /></label>
              <label class="field">送达节点<input v-model.number="orderForm.dropoff_node" type="number" min="0" /></label>
            </div>
            <div class="two-fields">
              <label class="field">下单时间(s)<input v-model.number="orderForm.created_s" type="number" min="0" step="1" /></label>
              <label class="field">承诺时间(s)<input v-model.number="orderForm.promised_s" type="number" min="0" step="1" /></label>
            </div>
            <label class="field">状态
              <select v-model="orderForm.status">
                <option v-for="s in statuses" :key="s" :value="s">{{ statusLabel(s) }}（{{ s }}）</option>
              </select>
            </label>
            <label class="field">备注<input v-model.trim="orderForm.note" maxlength="500" placeholder="如：少冰、放门口" /></label>
            <div class="form-actions">
              <button class="btn-primary" type="submit" :disabled="busy || !customers.length">{{ orderForm.id ? '保存订单' : '创建订单' }}</button>
              <button type="button" @click="resetOrderForm">重置</button>
            </div>
            <p v-if="!customers.length" class="muted">还没有 customer 用户，请先在“用户管理”中创建一个 customer。</p>
          </form>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>ID</th><th>客户</th><th>取货/送达</th><th>时间窗</th><th>状态</th><th>备注</th><th>操作</th></tr></thead>
              <tbody>
                <tr v-for="o in orders" :key="o.id">
                  <td>{{ o.id }}</td>
                  <td>{{ o.customer_name }} <span class="muted">#{{ o.customer_id }}</span></td>
                  <td>{{ o.pickup_node }} → {{ o.dropoff_node }}</td>
                  <td>{{ fmtSec(o.created_s) }} → {{ fmtSec(o.promised_s) }}</td>
                  <td><span :class="['state-pill', o.status]">{{ statusLabel(o.status) }}</span></td>
                  <td>{{ o.note || '—' }}</td>
                  <td class="row-actions">
                    <button class="btn-small" @click="editOrder(o)">编辑</button>
                    <button class="btn-small danger" @click="deleteOrder(o)">删除</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'

const emit = defineEmits(['run-created', 'auth-changed'])
const user = ref(null)
const users = ref([])
const customers = ref([])
const orders = ref([])
const tab = ref('orders')
const busy = ref(false)
const error = ref('')
const dispatchStrategy = ref('S3')
const dispatchMessage = ref('')
const loginForm = reactive({ username: '', password: '' })
const userForm = reactive({ id: null, username: '', display_name: '', phone: '', role: 'customer', password: '', active: true })
const orderForm = reactive({ id: null, customer_id: null, pickup_node: 0, dropoff_node: 1, created_s: 0, promised_s: 2700, status: 'pending', note: '' })

const isAdmin = computed(() => user.value?.role === 'admin')
const isStaff = computed(() => ['admin', 'dispatcher'].includes(user.value?.role))
const pendingOrders = computed(() => orders.value.filter((o) => o.status === 'pending'))
const statuses = ['pending', 'assigned', 'picked_up', 'delivering', 'delivered', 'timed_out', 'cancelled']
const ROLE_LABELS = { admin: '管理员', dispatcher: '调度员', customer: '客户' }
const STATUS_LABELS = {
  pending: '待派', assigned: '已派', picked_up: '已取', delivering: '配送中',
  delivered: '已送达', timed_out: '超时', cancelled: '取消',
}

const roleLabel = (r) => ROLE_LABELS[r] || r || '—'
const statusLabel = (s) => STATUS_LABELS[s] || s || '—'
function fmtSec(v) {
  const n = Number(v)
  if (!Number.isFinite(n)) return '—'
  const s = Math.max(0, Math.floor(n))
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((x) => String(x).padStart(2, '0')).join(':')
}

async function request(path, options = {}) {
  const response = await fetch(path, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.detail || ('HTTP ' + response.status))
  return data
}
const jsonOptions = (method, body) => ({
  method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
})

async function login() {
  busy.value = true
  error.value = ''
  try {
    const data = await request('/api/auth/login', jsonOptions('POST', loginForm))
    user.value = data.user
    emit('auth-changed', data.user)
    loginForm.password = ''
    tab.value = data.user.role === 'admin' ? 'users' : 'orders'
    await refreshAll()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

async function logout() {
  error.value = ''
  dispatchMessage.value = ''
  try { await request('/api/auth/logout', { method: 'POST' }) } catch { /* ignore */ }
  user.value = null
  users.value = []
  customers.value = []
  orders.value = []
  resetUserForm()
  resetOrderForm()
  emit('auth-changed', null)
}

async function loadUsers() { users.value = await request('/api/users') }
async function loadCustomers() {
  customers.value = await request('/api/customers')
  if (!customers.value.some((c) => c.id === orderForm.customer_id)) {
    orderForm.customer_id = customers.value[0]?.id ?? null
  }
}
async function loadOrders() { orders.value = await request('/api/orders') }

async function refreshAll() {
  busy.value = true
  error.value = ''
  try {
    if (isAdmin.value) await loadUsers()
    if (isStaff.value) {
      await loadCustomers()
      await loadOrders()
    }
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

function resetUserForm() {
  Object.assign(userForm, { id: null, username: '', display_name: '', phone: '', role: 'customer', password: '', active: true })
}
function editUser(u) {
  Object.assign(userForm, {
    id: u.id, username: u.username, display_name: u.display_name, phone: u.phone || '',
    role: u.role, password: '', active: u.active,
  })
  tab.value = 'users'
  error.value = ''
}

async function saveUser() {
  if (!userForm.id && userForm.password.length < 6) {
    error.value = '新用户密码至少 6 位'
    return
  }
  busy.value = true
  error.value = ''
  try {
    const body = {
      username: userForm.username, display_name: userForm.display_name, phone: userForm.phone,
      role: userForm.role, active: userForm.active,
    }
    if (userForm.password) body.password = userForm.password
    if (userForm.id) {
      await request(`/api/users/${userForm.id}`, jsonOptions('PATCH', body))
    } else {
      await request('/api/users', jsonOptions('POST', body))
    }
    resetUserForm()
    await loadUsers()
    await loadCustomers()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

async function deleteUser(u) {
  if (!window.confirm(`删除用户 ${u.username}？`)) return
  busy.value = true
  error.value = ''
  try {
    await request(`/api/users/${u.id}`, { method: 'DELETE' })
    if (userForm.id === u.id) resetUserForm()
    await loadUsers()
    await loadCustomers()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

function resetOrderForm() {
  Object.assign(orderForm, {
    id: null, customer_id: customers.value[0]?.id ?? null, pickup_node: 0, dropoff_node: 1,
    created_s: 0, promised_s: 2700, status: 'pending', note: '',
  })
}
function editOrder(o) {
  Object.assign(orderForm, {
    id: o.id, customer_id: o.customer_id, pickup_node: o.pickup_node, dropoff_node: o.dropoff_node,
    created_s: o.created_s, promised_s: o.promised_s, status: o.status, note: o.note || '',
  })
  tab.value = 'orders'
  error.value = ''
}

async function dispatchOrders() {
  busy.value = true
  error.value = ''
  dispatchMessage.value = ''
  try {
    const data = await request(
      '/api/orders/dispatch',
      jsonOptions('POST', { strategy: dispatchStrategy.value }),
    )
    await loadOrders()
    dispatchMessage.value = `已生成 ${data.run.run_id}（${data.order_ids.length} 张订单）`
    emit('run-created', data.run.run_id)
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

async function saveOrder() {
  if (!orderForm.customer_id) {
    error.value = '请选择订单客户（需为 customer 用户）'
    return
  }
  busy.value = true
  error.value = ''
  try {
    const body = {
      customer_id: orderForm.customer_id,
      pickup_node: orderForm.pickup_node,
      dropoff_node: orderForm.dropoff_node,
      created_s: orderForm.created_s,
      promised_s: orderForm.promised_s,
      status: orderForm.status,
      note: orderForm.note,
    }
    if (orderForm.id) {
      await request(`/api/orders/${orderForm.id}`, jsonOptions('PATCH', body))
    } else {
      await request('/api/orders', jsonOptions('POST', body))
    }
    resetOrderForm()
    await loadOrders()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

async function deleteOrder(o) {
  if (!window.confirm(`删除订单 #${o.id}？`)) return
  busy.value = true
  error.value = ''
  try {
    await request(`/api/orders/${o.id}`, { method: 'DELETE' })
    if (orderForm.id === o.id) resetOrderForm()
    await loadOrders()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  try {
    const data = await request('/api/auth/me')
    user.value = data.user || null
    emit('auth-changed', user.value)
    if (!user.value) return
    tab.value = user.value.role === 'admin' ? 'users' : 'orders'
    await refreshAll()
  } catch {
    user.value = null
    emit('auth-changed', null)
  }
})
</script>

<style scoped>
.login-box { display: flex; gap: 14px; align-items: flex-end; flex-wrap: wrap; padding: 16px; background: #f8fafc; border: 1px solid var(--line); border-radius: 12px; }
.login-box .field { min-width: 180px; }
.admin-error { background: #fdf0f2; color: var(--red); border: 1px solid #f0c9d0; border-radius: 9px; padding: 9px 12px; margin: 10px 0; font-size: 13px; }
.admin-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0 12px; }
.admin-tabs { display: flex; gap: 8px; margin: 4px 0 12px; border-bottom: 1px solid var(--line); padding-bottom: 8px; }
.dispatch-bar { display: flex; gap: 10px; align-items: flex-end; flex-wrap: wrap; background: #fff7eb; border: 1px solid #f1d8af; border-radius: 10px; padding: 10px 12px; margin-bottom: 12px; }
.dispatch-bar .field { min-width: 95px; }
.dispatch-ok { color: var(--green); font-size: 12px; font-weight: 700; }
.tab-btn { background: #f8fafc; }
.tab-btn.active { background: var(--primary); border-color: var(--primary); color: #fff; font-weight: 700; }
.admin-grid { display: grid; grid-template-columns: 330px minmax(0, 1fr); gap: 16px; align-items: start; }
.admin-form { background: #f8fafc; border: 1px solid var(--line); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
.admin-form h3 { margin: 0 0 2px; }
.admin-form .field { font-size: 12px; color: var(--muted); }
.admin-form input, .admin-form select { width: 100%; }
.two-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.checkline { display: flex; align-items: center; gap: 7px; font-size: 13px; color: var(--ink); }
.checkline input { width: auto; }
.form-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 2px; }
.admin-table-wrap { overflow: auto; border: 1px solid var(--line); border-radius: 10px; background: #fff; max-height: 480px; }
.admin-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.admin-table th { position: sticky; top: 0; background: #eef4fb; color: var(--navy); text-align: left; padding: 8px 9px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.admin-table td { padding: 7px 9px; border-bottom: 1px solid #edf1f6; vertical-align: top; }
.admin-table tr:last-child td { border-bottom: 0; }
.row-actions { white-space: nowrap; }
.btn-small.danger { color: var(--red); border-color: #e8bcc4; }
.state-pill { display: inline-block; padding: 1px 7px; border-radius: 999px; background: #eef4fb; color: var(--navy); font-size: 11px; }
.state-pill.on, .state-pill.delivered { background: #e7f6ed; color: var(--green); }
.state-pill.off, .state-pill.cancelled, .state-pill.timed_out { background: #fbecef; color: var(--red); }
.state-pill.pending, .state-pill.assigned, .state-pill.picked_up, .state-pill.delivering { background: #fff4e5; color: #a55a08; }
@media (max-width: 980px) {
  .admin-grid { grid-template-columns: 1fr; }
  .admin-table-wrap { max-height: none; }
}
</style>
