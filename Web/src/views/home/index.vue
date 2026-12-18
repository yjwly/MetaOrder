<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Box,
  CircleCheck,
  Clock,
  DataAnalysis,
  Document,
  Download,
  Expand,
  Fold,
  Goods,
  Grid,
  List,
  Menu,
  Plus,
  RefreshRight,
  Search,
  Setting,
  ShoppingBag,
  ShoppingCart,
  User,
  Van,
  Wallet,
  Warning
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

type OrderStatus = '待审核' | '生产中' | '待发货' | '已完成'

interface Order {
  id: string
  customer: string
  product: string
  quantity: number
  amount: number
  status: OrderStatus
  time: string
  owner: string
}

const user = useUserStore()
const router = useRouter()
const collapsed = ref(false)
const mobileOpen = ref(false)
const activeNav = ref('工作台')
const keyword = ref('')
const statusFilter = ref('全部')
const orderDialogVisible = ref(false)
const detailVisible = ref(false)
const selectedOrder = ref<Order | null>(null)
const refreshing = ref(false)
const lastUpdated = ref(dayjs().format('HH:mm'))

const navGroups = [
  {
    title: '概览',
    items: [{ label: '工作台', icon: Grid }]
  },
  {
    title: '业务管理',
    items: [
      { label: '销售管理', icon: ShoppingCart },
      { label: '采购管理', icon: Document },
      { label: '库存管理', icon: Box, badge: 3 },
      { label: '生产管理', icon: Van },
      { label: '客户管理', icon: User }
    ]
  },
  {
    title: '组织与设置',
    items: [
      { label: '数据报表', icon: DataAnalysis },
      { label: '单据中心', icon: List },
      { label: '系统设置', icon: Setting }
    ]
  }
]

const stats = [
  {
    label: '本月销售额',
    value: '¥ 1,284,560',
    change: '+12.5%',
    note: '较上月',
    icon: Wallet,
    tone: 'blue',
    spark: '2,30 16,25 30,27 44,16 58,20 72,9 88,5'
  },
  {
    label: '待处理订单',
    value: '128',
    change: '+8.2%',
    note: '较昨日',
    icon: ShoppingCart,
    tone: 'violet',
    spark: '2,28 16,30 30,20 44,23 58,12 72,16 88,7'
  },
  {
    label: '本月采购额',
    value: '¥ 368,420',
    change: '-3.6%',
    note: '较上月',
    icon: ShoppingBag,
    tone: 'orange',
    spark: '2,12 16,8 30,16 44,13 58,23 72,20 88,27'
  },
  {
    label: '库存周转率',
    value: '86.4%',
    change: '+4.1%',
    note: '较上月',
    icon: Box,
    tone: 'green',
    spark: '2,29 16,22 30,25 44,15 58,18 72,8 88,10'
  }
]

const periodMap = {
  近7天: {
    amount: '286,420',
    compare: '较上周增长 12.8%',
    labels: ['12/11', '12/12', '12/13', '12/14', '12/15', '12/16', '12/17'],
    values: [28, 42, 36, 58, 48, 72, 66],
    previous: [24, 31, 40, 38, 45, 50, 56]
  },
  近30天: {
    amount: '1,084,260',
    compare: '较上月增长 9.6%',
    labels: ['11/18', '11/23', '11/28', '12/03', '12/08', '12/13', '12/17'],
    values: [35, 48, 43, 62, 55, 76, 70],
    previous: [28, 35, 32, 45, 48, 55, 58]
  },
  本年度: {
    amount: '12,682,900',
    compare: '较去年增长 18.2%',
    labels: ['1月', '3月', '5月', '7月', '9月', '11月', '12月'],
    values: [32, 39, 48, 45, 61, 72, 78],
    previous: [26, 30, 36, 40, 43, 52, 57]
  }
}

type Period = keyof typeof periodMap
const activePeriod = ref<Period>('近7天')
const currentPeriod = computed(() => periodMap[activePeriod.value])

function createPoints(values: number[]) {
  return values.map((value, index) => ({
    x: 48 + index * (652 / (values.length - 1)),
    y: 220 - value * 2.125,
    value
  }))
}

const chartPoints = computed(() => createPoints(currentPeriod.value.values))
const previousPoints = computed(() => createPoints(currentPeriod.value.previous))
const linePath = computed(() =>
  chartPoints.value.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
)
const previousPath = computed(() =>
  previousPoints.value.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
)
const areaPath = computed(() => `${linePath.value} L 700 220 L 48 220 Z`)
const gridLines = [50, 92.5, 135, 177.5, 220]
const gridLabels = ['80k', '60k', '40k', '20k', '0']

const channels = [
  { name: '直销客户', value: '¥ 586,200', percent: 78, color: '#3478f6' },
  { name: '渠道分销', value: '¥ 412,800', percent: 64, color: '#7c62e8' },
  { name: '线上商城', value: '¥ 285,560', percent: 46, color: '#18a979' }
]

const orders = ref<Order[]>([
  {
    id: 'SO20261217008',
    customer: '远航智能科技有限公司',
    product: '高精度伺服电机',
    quantity: 120,
    amount: 86400,
    status: '生产中',
    time: '12-17 14:32',
    owner: '林经理'
  },
  {
    id: 'SO20261217007',
    customer: '恒瑞精密制造有限公司',
    product: '工业控制面板',
    quantity: 80,
    amount: 52800,
    status: '待审核',
    time: '12-17 11:26',
    owner: '陈晓'
  },
  {
    id: 'SO20261216012',
    customer: '中科自动化设备厂',
    product: '智能传感器模组',
    quantity: 260,
    amount: 117000,
    status: '待发货',
    time: '12-16 17:08',
    owner: '林经理'
  },
  {
    id: 'SO20261216009',
    customer: '华骏机械设备有限公司',
    product: '精密传动组件',
    quantity: 45,
    amount: 67500,
    status: '已完成',
    time: '12-16 15:40',
    owner: '周宁'
  },
  {
    id: 'SO20261215016',
    customer: '启明电子科技有限公司',
    product: '工业控制面板',
    quantity: 150,
    amount: 99000,
    status: '生产中',
    time: '12-15 10:18',
    owner: '陈晓'
  }
])

const orderFilters = ['全部', '待审核', '生产中', '待发货', '已完成']
const filteredOrders = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return orders.value.filter((order) => {
    const matchesStatus = statusFilter.value === '全部' || order.status === statusFilter.value
    const matchesKeyword =
      !query ||
      `${order.id}${order.customer}${order.product}${order.owner}`.toLowerCase().includes(query)
    return matchesStatus && matchesKeyword
  })
})

const tasks = ref([
  { id: 1, title: '审核恒瑞精密销售订单', tag: '销售', time: '今天 16:00', done: false },
  { id: 2, title: '确认 12 月采购付款计划', tag: '采购', time: '今天 18:00', done: false },
  { id: 3, title: '跟进 A 仓库库存盘点', tag: '库存', time: '明天 10:00', done: false },
  { id: 4, title: '复盘本周生产达成率', tag: '生产', time: '昨天', done: true }
])
const remainingTasks = computed(() => tasks.value.filter((task) => !task.done).length)

const inventories = ref([
  { code: 'WL-10028', name: '高精度轴承', warehouse: '华东一号仓', stock: 18, unit: '件', percent: 18, restocked: false },
  { code: 'WL-20316', name: '智能传感器', warehouse: '华南中心仓', stock: 32, unit: '件', percent: 32, restocked: false },
  { code: 'WL-30109', name: '铝合金外壳', warehouse: '华东一号仓', stock: 45, unit: '件', percent: 45, restocked: false }
])

const notices = [
  { title: '有 3 项物料低于安全库存', time: '10 分钟前', type: 'warning' },
  { title: '订单 SO20261217008 已开始生产', time: '35 分钟前', type: 'primary' },
  { title: '本月销售目标已完成 72%', time: '2 小时前', type: 'success' }
]

const now = dayjs()
const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const today = `${now.format('YYYY年M月D日')} · ${weekdays[now.day()]}`
const greeting = computed(() => {
  const hour = dayjs().hour()
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})
const displayName = computed(() => user.realName || user.userName || '林经理')

const emptyOrderForm = () => ({
  customer: '',
  product: '',
  quantity: 1,
  amount: 10000
})
const orderForm = ref(emptyOrderForm())

function statusClass(status: OrderStatus) {
  return {
    待审核: 'is-review',
    生产中: 'is-processing',
    待发货: 'is-shipping',
    已完成: 'is-done'
  }[status]
}

function statusCount(status: string) {
  return status === '全部' ? orders.value.length : orders.value.filter((order) => order.status === status).length
}

function onNavClick(label: string) {
  activeNav.value = label
  mobileOpen.value = false
  if (label !== '工作台') ElMessage.info(`已选择「${label}」，当前展示工作台 UI`)
}

function openNewOrder() {
  orderForm.value = emptyOrderForm()
  orderDialogVisible.value = true
}

function createOrder() {
  if (!orderForm.value.customer.trim() || !orderForm.value.product.trim()) {
    ElMessage.warning('请填写客户名称和商品名称')
    return
  }
  const newOrder: Order = {
    id: `SO${dayjs().format('YYYYMMDD')}${String(orders.value.length + 9).padStart(3, '0')}`,
    customer: orderForm.value.customer.trim(),
    product: orderForm.value.product.trim(),
    quantity: orderForm.value.quantity,
    amount: orderForm.value.amount,
    status: '待审核',
    time: dayjs().format('MM-DD HH:mm'),
    owner: displayName.value
  }
  orders.value.unshift(newOrder)
  statusFilter.value = '全部'
  orderDialogVisible.value = false
  ElMessage.success('销售订单已创建')
}

function viewOrder(order: Order) {
  selectedOrder.value = order
  detailVisible.value = true
}

function exportReport() {
  const header = ['订单编号', '客户', '商品', '数量', '金额', '状态', '创建时间']
  const rows = filteredOrders.value.map((order) => [
    order.id,
    order.customer,
    order.product,
    order.quantity,
    order.amount,
    order.status,
    order.time
  ])
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `MetaOrder订单报表-${dayjs().format('YYYYMMDD')}.csv`
  link.click()
  URL.revokeObjectURL(url)
  ElMessage.success('订单报表已导出')
}

function refreshData() {
  refreshing.value = true
  window.setTimeout(() => {
    lastUpdated.value = dayjs().format('HH:mm')
    refreshing.value = false
    ElMessage.success('数据已更新')
  }, 600)
}

function replenish(item: (typeof inventories.value)[number]) {
  item.restocked = true
  ElMessage.success(`已为「${item.name}」创建补货申请`)
}

async function onLogout() {
  await user.logout()
  router.replace('/login')
}

function handleUserCommand(command: string) {
  if (command === 'logout') onLogout()
  if (command === 'profile') ElMessage.info('个人中心 UI 待接入')
}
</script>

<template>
  <div class="dashboard" :class="{ 'is-collapsed': collapsed }">
    <button
      v-if="mobileOpen"
      class="sidebar-overlay"
      aria-label="关闭导航"
      @click="mobileOpen = false"
    ></button>

    <aside class="sidebar" :class="{ 'is-mobile-open': mobileOpen }">
      <div class="brand">
        <span class="brand__mark">M</span>
        <span class="brand__text">
          <strong>元序</strong>
          <small>METAORDER</small>
        </span>
      </div>

      <div class="workspace-switch">
        <span class="workspace-switch__icon"><Goods /></span>
        <span class="workspace-switch__text">
          <small>当前工作空间</small>
          <strong>智能制造中心</strong>
        </span>
        <el-icon class="workspace-switch__arrow"><ArrowDown /></el-icon>
      </div>

      <nav class="navigation" aria-label="主导航">
        <div v-for="group in navGroups" :key="group.title" class="nav-group">
          <p class="nav-group__title">{{ group.title }}</p>
          <button
            v-for="item in group.items"
            :key="item.label"
            class="nav-item"
            :class="{ active: activeNav === item.label }"
            :title="collapsed ? item.label : ''"
            @click="onNavClick(item.label)"
          >
            <el-icon class="nav-item__icon"><component :is="item.icon" /></el-icon>
            <span class="nav-item__label">{{ item.label }}</span>
            <span v-if="item.badge" class="nav-item__badge">{{ item.badge }}</span>
            <span v-if="activeNav === item.label" class="nav-item__marker"></span>
          </button>
        </div>
      </nav>

      <div class="sidebar__bottom">
        <div class="help-card">
          <span class="help-card__icon"><Document /></span>
          <strong>需要帮助？</strong>
          <p>查看产品指南，快速掌握元序 ERP</p>
          <button @click="ElMessage.info('使用指南 UI 待接入')">
            查看使用指南
            <el-icon><ArrowRight /></el-icon>
          </button>
        </div>
        <div class="sidebar-foot">
          <span class="sidebar-foot__dot"></span>
          <span>系统服务运行正常</span>
        </div>
      </div>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <div class="topbar__left">
          <button class="icon-button desktop-collapse" aria-label="折叠导航" @click="collapsed = !collapsed">
            <el-icon :size="19"><Expand v-if="collapsed" /><Fold v-else /></el-icon>
          </button>
          <button class="icon-button mobile-menu" aria-label="打开导航" @click="mobileOpen = true">
            <el-icon :size="20"><Menu /></el-icon>
          </button>
          <div class="breadcrumb">
            <span>首页</span>
            <i>/</i>
            <strong>{{ activeNav }}</strong>
          </div>
        </div>

        <div class="topbar__right">
          <el-input
            v-model="keyword"
            class="global-search"
            clearable
            placeholder="搜索订单、客户或商品"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>

          <span class="topbar__date">{{ now.format('M月D日') }} {{ weekdays[now.day()] }}</span>

          <el-popover placement="bottom-end" :width="340" trigger="click" popper-class="notice-popover">
            <template #reference>
              <button class="icon-button notice-button" aria-label="消息通知">
                <el-icon :size="19"><Bell /></el-icon>
                <i></i>
              </button>
            </template>
            <div class="notice-panel">
              <div class="notice-panel__head">
                <strong>消息通知</strong>
                <span>3 条未读</span>
              </div>
              <div v-for="notice in notices" :key="notice.title" class="notice-item">
                <span class="notice-item__dot" :class="`is-${notice.type}`"></span>
                <div>
                  <p>{{ notice.title }}</p>
                  <small>{{ notice.time }}</small>
                </div>
              </div>
              <button class="notice-panel__all" @click="ElMessage.info('已查看全部通知')">查看全部通知</button>
            </div>
          </el-popover>

          <span class="topbar__divider"></span>

          <el-dropdown trigger="click" @command="handleUserCommand">
            <button class="user-menu">
              <span class="avatar">{{ displayName.slice(0, 1) }}</span>
              <span class="user-menu__text">
                <strong>{{ displayName }}</strong>
                <small>系统管理员</small>
              </span>
              <el-icon><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="main-content">
        <section class="welcome-row">
          <div>
            <p class="eyebrow">WORKSPACE OVERVIEW</p>
            <h1>{{ greeting }}，{{ displayName }}</h1>
            <p class="welcome-row__sub">{{ today }}，今天也请高效地推进每一项工作。</p>
          </div>
          <div class="welcome-row__actions">
            <button class="button button--secondary" @click="exportReport">
              <el-icon><Download /></el-icon>
              导出报表
            </button>
            <button class="button button--primary" @click="openNewOrder">
              <el-icon><Plus /></el-icon>
              新建订单
            </button>
          </div>
        </section>

        <section class="stats-grid" aria-label="核心经营指标">
          <article v-for="stat in stats" :key="stat.label" class="stat-card" :class="`is-${stat.tone}`">
            <div class="stat-card__top">
              <span class="stat-card__icon"><el-icon :size="22"><component :is="stat.icon" /></el-icon></span>
              <svg class="stat-card__spark" viewBox="0 0 90 36" aria-hidden="true">
                <polyline :points="stat.spark" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
            <p class="stat-card__label">{{ stat.label }}</p>
            <div class="stat-card__value">{{ stat.value }}</div>
            <div class="stat-card__meta">
              <span :class="{ negative: stat.change.startsWith('-') }">{{ stat.change }}</span>
              <small>{{ stat.note }}</small>
            </div>
          </article>
        </section>

        <section class="overview-grid">
          <article class="card revenue-card">
            <header class="card__header">
              <div>
                <h2>销售趋势</h2>
                <p>销售收入与同期数据对比</p>
              </div>
              <div class="segmented-control">
                <button
                  v-for="period in Object.keys(periodMap) as Period[]"
                  :key="period"
                  :class="{ active: activePeriod === period }"
                  @click="activePeriod = period"
                >
                  {{ period }}
                </button>
              </div>
            </header>

            <div class="revenue-summary">
              <div>
                <span>销售收入（元）</span>
                <strong>¥ {{ currentPeriod.amount }}</strong>
              </div>
              <span class="growth-badge">{{ currentPeriod.compare }}</span>
            </div>

            <div class="chart-legend">
              <span><i class="is-current"></i>本期收入</span>
              <span><i class="is-previous"></i>同期收入</span>
            </div>

            <div class="line-chart">
              <svg viewBox="0 0 740 270" role="img" aria-label="销售收入趋势图">
                <defs>
                  <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#3478f6" stop-opacity="0.24" />
                    <stop offset="100%" stop-color="#3478f6" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <g class="chart-grid">
                  <template v-for="(line, index) in gridLines" :key="line">
                    <line x1="48" :y1="line" x2="700" :y2="line" />
                    <text x="8" :y="line + 4">{{ gridLabels[index] }}</text>
                  </template>
                </g>
                <path :d="areaPath" fill="url(#revenueArea)" />
                <path :d="previousPath" class="chart-line chart-line--previous" />
                <path :d="linePath" class="chart-line chart-line--current" />
                <g v-for="point in chartPoints" :key="point.x" class="chart-point">
                  <circle :cx="point.x" :cy="point.y" r="8" class="chart-point__hit" />
                  <circle :cx="point.x" :cy="point.y" r="4" class="chart-point__dot" />
                  <title>{{ point.value }}k</title>
                </g>
                <g class="chart-x-labels">
                  <text
                    v-for="(label, index) in currentPeriod.labels"
                    :key="label"
                    :x="chartPoints[index].x"
                    y="254"
                    text-anchor="middle"
                  >
                    {{ label }}
                  </text>
                </g>
              </svg>
            </div>
          </article>

          <article class="card target-card">
            <header class="card__header">
              <div>
                <h2>本月销售目标</h2>
                <p>12 月 1 日 — 12 月 31 日</p>
              </div>
              <button class="text-button" @click="ElMessage.info('目标详情 UI 待接入')">详情</button>
            </header>

            <div class="target-ring-wrap">
              <div class="target-ring">
                <div class="target-ring__inner">
                  <strong>72<span>%</span></strong>
                  <small>目标完成率</small>
                </div>
              </div>
              <div class="target-ring__caption">
                <span><i></i>已完成 ¥ 1,284,560</span>
                <span>总目标 ¥ 1,800,000</span>
              </div>
            </div>

            <div class="channel-list">
              <div v-for="channel in channels" :key="channel.name" class="channel-item">
                <div class="channel-item__meta">
                  <span>{{ channel.name }}</span>
                  <strong>{{ channel.value }}</strong>
                </div>
                <div class="progress-track">
                  <span :style="{ width: `${channel.percent}%`, background: channel.color }"></span>
                </div>
              </div>
            </div>

            <div class="target-tip">
              <el-icon><CircleCheck /></el-icon>
              <span>保持当前节奏，预计可提前 <strong>3 天</strong> 完成目标</span>
            </div>
          </article>
        </section>

        <section class="business-grid">
          <article class="card orders-card">
            <header class="card__header orders-card__header">
              <div>
                <h2>最新订单</h2>
                <p>实时跟进销售订单处理进度</p>
              </div>
              <button class="text-button text-button--with-icon" @click="statusFilter = '全部'; keyword = ''">
                查看全部
                <el-icon><ArrowRight /></el-icon>
              </button>
            </header>

            <div class="order-tabs">
              <button
                v-for="filter in orderFilters"
                :key="filter"
                :class="{ active: statusFilter === filter }"
                @click="statusFilter = filter"
              >
                {{ filter }}
                <span>{{ statusCount(filter) }}</span>
              </button>
            </div>

            <div v-if="keyword" class="search-result-tip">
              <span>“{{ keyword }}” 的搜索结果，共 {{ filteredOrders.length }} 条</span>
              <button @click="keyword = ''">清除搜索</button>
            </div>

            <div class="table-wrap">
              <table class="order-table">
                <thead>
                  <tr>
                    <th>订单编号</th>
                    <th>客户 / 商品</th>
                    <th>数量</th>
                    <th>订单金额</th>
                    <th>状态</th>
                    <th>创建时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in filteredOrders" :key="order.id">
                    <td><button class="order-number" @click="viewOrder(order)">{{ order.id }}</button></td>
                    <td>
                      <div class="order-product">
                        <strong>{{ order.customer }}</strong>
                        <span>{{ order.product }}</span>
                      </div>
                    </td>
                    <td>{{ order.quantity }} 件</td>
                    <td class="order-amount">¥ {{ order.amount.toLocaleString() }}</td>
                    <td><span class="order-status" :class="statusClass(order.status)"><i></i>{{ order.status }}</span></td>
                    <td class="order-time">{{ order.time }}</td>
                    <td><button class="row-action" @click="viewOrder(order)">详情</button></td>
                  </tr>
                  <tr v-if="filteredOrders.length === 0">
                    <td colspan="7" class="empty-table">没有找到匹配的订单，请调整筛选条件</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <footer class="orders-card__footer">
              <span>共 {{ filteredOrders.length }} 条订单</span>
              <div class="pagination-preview">
                <button disabled>上一页</button>
                <button class="active">1</button>
                <button disabled>下一页</button>
              </div>
            </footer>
          </article>

          <div class="side-stack">
            <article class="card tasks-card">
              <header class="card__header">
                <div>
                  <h2>今日待办</h2>
                  <p>还有 {{ remainingTasks }} 项任务待完成</p>
                </div>
                <span class="header-icon is-blue"><el-icon><Clock /></el-icon></span>
              </header>
              <div class="task-list">
                <div v-for="task in tasks" :key="task.id" class="task-item" :class="{ done: task.done }">
                  <el-checkbox v-model="task.done" />
                  <div class="task-item__content">
                    <p>{{ task.title }}</p>
                    <span><i>{{ task.tag }}</i>{{ task.time }}</span>
                  </div>
                </div>
              </div>
              <button class="full-text-button" @click="ElMessage.info('新建待办 UI 待接入')">
                <el-icon><Plus /></el-icon>
                添加新待办
              </button>
            </article>

            <article class="card inventory-card">
              <header class="card__header">
                <div>
                  <h2>库存预警</h2>
                  <p>以下物料低于安全库存</p>
                </div>
                <span class="header-icon is-orange"><el-icon><Warning /></el-icon></span>
              </header>
              <div class="inventory-list">
                <div v-for="item in inventories" :key="item.code" class="inventory-item">
                  <div class="inventory-item__top">
                    <div>
                      <strong>{{ item.name }}</strong>
                      <span>{{ item.code }} · {{ item.warehouse }}</span>
                    </div>
                    <b>{{ item.stock }} <small>{{ item.unit }}</small></b>
                  </div>
                  <div class="inventory-item__bottom">
                    <div class="progress-track is-stock">
                      <span :style="{ width: `${item.percent}%` }"></span>
                    </div>
                    <button :disabled="item.restocked" @click="replenish(item)">
                      {{ item.restocked ? '已申请' : '补货' }}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <footer class="page-footer">
          <span>© 2026 元序 MetaOrder · 让制造更高效，让资源更有序</span>
          <button :disabled="refreshing" @click="refreshData">
            <el-icon :class="{ spinning: refreshing }"><RefreshRight /></el-icon>
            数据更新于 {{ lastUpdated }}
          </button>
        </footer>
      </main>
    </div>

    <el-dialog
      v-model="orderDialogVisible"
      title="新建销售订单"
      width="min(520px, calc(100vw - 32px))"
      class="order-dialog"
    >
      <el-form label-position="top">
        <el-form-item label="客户名称" required>
          <el-input v-model="orderForm.customer" placeholder="请输入客户或企业名称" />
        </el-form-item>
        <el-form-item label="商品名称" required>
          <el-input v-model="orderForm.product" placeholder="请输入商品名称" />
        </el-form-item>
        <div class="form-grid">
          <el-form-item label="订单数量" required>
            <el-input-number v-model="orderForm.quantity" :min="1" :max="99999" controls-position="right" />
          </el-form-item>
          <el-form-item label="订单金额（元）" required>
            <el-input-number v-model="orderForm.amount" :min="0" :step="1000" controls-position="right" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <button class="button button--secondary" @click="orderDialogVisible = false">取消</button>
        <button class="button button--primary" @click="createOrder">创建订单</button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="detailVisible"
      title="订单详情"
      width="min(560px, calc(100vw - 32px))"
      class="order-dialog"
    >
      <el-descriptions v-if="selectedOrder" :column="2" border>
        <el-descriptions-item label="订单编号" :span="2">{{ selectedOrder.id }}</el-descriptions-item>
        <el-descriptions-item label="客户名称" :span="2">{{ selectedOrder.customer }}</el-descriptions-item>
        <el-descriptions-item label="商品名称" :span="2">{{ selectedOrder.product }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ selectedOrder.quantity }} 件</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥ {{ selectedOrder.amount.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ selectedOrder.owner }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <span class="order-status" :class="statusClass(selectedOrder.status)"><i></i>{{ selectedOrder.status }}</span>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <button class="button button--primary" @click="detailVisible = false">完成</button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.dashboard {
  --sidebar-width: 242px;
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  min-height: 100vh;
  color: #172033;
  background: #f4f6fa;
  transition: grid-template-columns 0.25s ease;
}

.dashboard.is-collapsed {
  --sidebar-width: 80px;
}

button {
  color: inherit;
  border: 0;
  cursor: pointer;
}

button:focus-visible {
  outline: 3px solid rgba(52, 120, 246, 0.24);
  outline-offset: 2px;
}

button:disabled {
  cursor: not-allowed;
}

.sidebar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  color: #c0c9da;
  background:
    radial-gradient(circle at 20% 0%, rgba(58, 108, 190, 0.17), transparent 28%),
    linear-gradient(180deg, #111c31 0%, #0e1728 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.04);
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  height: 74px;
  padding: 0 22px;
  white-space: nowrap;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.brand__mark {
  display: grid;
  place-items: center;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  color: #fff;
  font-size: 20px;
  font-weight: 800;
  font-style: italic;
  font-family: "Segoe UI", sans-serif;
  background: linear-gradient(145deg, #5b9cff, #2868e8);
  border-radius: 11px;
  box-shadow: 0 8px 18px rgba(26, 100, 238, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  transition: opacity 0.15s ease;
}

.brand__text strong {
  color: #fff;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: 3px;
}

.brand__text small {
  margin-top: 5px;
  color: #7f8da7;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 1.6px;
}

.workspace-switch {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 58px;
  margin: 18px 14px 12px;
  padding: 10px 12px;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 11px;
}

.workspace-switch__icon {
  display: grid;
  place-items: center;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  color: #8fb8ff;
  background: rgba(66, 127, 235, 0.16);
  border-radius: 8px;
}

.workspace-switch__icon svg {
  width: 16px;
}

.workspace-switch__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  line-height: 1.35;
}

.workspace-switch__text small {
  color: #74829a;
  font-size: 9px;
}

.workspace-switch__text strong {
  margin-top: 3px;
  overflow: hidden;
  color: #d9e1ef;
  font-size: 12px;
  font-weight: 500;
  text-overflow: ellipsis;
}

.workspace-switch__arrow {
  color: #6e7c93;
  font-size: 12px;
}

.navigation {
  flex: 1;
  padding: 0 12px 16px;
  overflow-x: hidden;
  overflow-y: auto;
}

.navigation::-webkit-scrollbar {
  width: 0;
}

.nav-group {
  margin-top: 18px;
}

.nav-group:first-child {
  margin-top: 6px;
}

.nav-group__title {
  height: 22px;
  margin: 0 12px 7px;
  overflow: hidden;
  color: #5f6e87;
  font-size: 10px;
  font-weight: 500;
  line-height: 22px;
  letter-spacing: 1px;
  white-space: nowrap;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 43px;
  margin: 3px 0;
  padding: 0 13px;
  color: #98a6bb;
  font-size: 13px;
  text-align: left;
  white-space: nowrap;
  background: transparent;
  border-radius: 9px;
  transition: color 0.18s ease, background 0.18s ease;
}

.nav-item:hover {
  color: #e4ebf7;
  background: rgba(255, 255, 255, 0.05);
}

.nav-item.active {
  color: #fff;
  font-weight: 500;
  background: linear-gradient(90deg, rgba(52, 120, 246, 0.25), rgba(52, 120, 246, 0.12));
}

.nav-item__icon {
  flex: 0 0 20px;
  width: 20px;
  font-size: 18px;
}

.nav-item.active .nav-item__icon {
  color: #71a4ff;
}

.nav-item__label {
  flex: 1;
}

.nav-item__badge {
  display: grid;
  place-items: center;
  min-width: 19px;
  height: 19px;
  padding: 0 5px;
  color: #ffbf80;
  font-size: 10px;
  background: rgba(238, 146, 51, 0.15);
  border-radius: 6px;
}

.nav-item__marker {
  position: absolute;
  top: 11px;
  right: -12px;
  width: 3px;
  height: 21px;
  background: #4c8dff;
  border-radius: 3px 0 0 3px;
  box-shadow: 0 0 12px rgba(76, 141, 255, 0.55);
}

.sidebar__bottom {
  padding: 12px 14px 16px;
}

.help-card {
  position: relative;
  padding: 16px;
  overflow: hidden;
  white-space: nowrap;
  background: linear-gradient(145deg, rgba(58, 115, 216, 0.18), rgba(255, 255, 255, 0.035));
  border: 1px solid rgba(124, 157, 219, 0.13);
  border-radius: 12px;
}

.help-card::after {
  position: absolute;
  right: -26px;
  bottom: -34px;
  width: 90px;
  height: 90px;
  content: "";
  background: rgba(68, 126, 231, 0.09);
  border-radius: 50%;
}

.help-card__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-bottom: 11px;
  color: #8fb8ff;
  background: rgba(75, 137, 247, 0.13);
  border-radius: 8px;
}

.help-card__icon svg {
  width: 16px;
}

.help-card strong {
  display: block;
  color: #d8e2f2;
  font-size: 12px;
  font-weight: 550;
}

.help-card p {
  margin-top: 5px;
  color: #7888a3;
  font-size: 9px;
  line-height: 1.65;
  white-space: normal;
}

.help-card button {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 11px;
  padding: 0;
  color: #83affb;
  font-size: 10px;
  background: transparent;
}

.sidebar-foot {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 16px;
  color: #53627a;
  font-size: 9px;
  white-space: nowrap;
}

.sidebar-foot__dot {
  width: 6px;
  height: 6px;
  background: #39b98a;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgba(57, 185, 138, 0.09);
}

.is-collapsed .brand {
  padding: 0 22px;
}

.is-collapsed .brand__text,
.is-collapsed .workspace-switch__text,
.is-collapsed .workspace-switch__arrow,
.is-collapsed .nav-item__label,
.is-collapsed .nav-item__badge,
.is-collapsed .help-card,
.is-collapsed .sidebar-foot span:last-child {
  display: none;
}

.is-collapsed .workspace-switch {
  justify-content: center;
  margin-right: 14px;
  margin-left: 14px;
  padding: 10px;
}

.is-collapsed .nav-group__title {
  height: 5px;
  margin-bottom: 10px;
  color: transparent;
}

.is-collapsed .nav-item {
  justify-content: center;
  padding: 0;
}

.is-collapsed .nav-item__marker {
  right: -12px;
}

.workspace {
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 74px;
  padding: 0 28px;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid #e9edf4;
  backdrop-filter: blur(14px);
}

.topbar__left,
.topbar__right {
  display: flex;
  align-items: center;
}

.topbar__left {
  gap: 17px;
}

.topbar__right {
  gap: 16px;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: #647087;
  background: transparent;
  border-radius: 9px;
  transition: color 0.18s ease, background 0.18s ease;
}

.icon-button:hover {
  color: #2468df;
  background: #f0f5fc;
}

.mobile-menu {
  display: none;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  white-space: nowrap;
}

.breadcrumb span {
  color: #99a2b2;
}

.breadcrumb i {
  color: #c8ced8;
  font-style: normal;
}

.breadcrumb strong {
  color: #3b4658;
  font-weight: 500;
}

.global-search {
  width: 230px;
}

.global-search :deep(.el-input__wrapper) {
  background: #f5f7fa;
  border-radius: 9px;
  box-shadow: none;
}

.global-search :deep(.el-input__wrapper.is-focus) {
  background: #fff;
  box-shadow: 0 0 0 1px #3478f6 inset, 0 0 0 3px rgba(52, 120, 246, 0.08);
}

.global-search :deep(.el-input__inner) {
  font-size: 12px;
}

.topbar__date {
  color: #8a94a5;
  font-size: 11px;
  white-space: nowrap;
}

.notice-button {
  position: relative;
}

.notice-button > i {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 6px;
  height: 6px;
  background: #f06464;
  border: 2px solid #fff;
  border-radius: 50%;
  box-sizing: content-box;
}

.topbar__divider {
  width: 1px;
  height: 26px;
  background: #edf0f5;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0;
  text-align: left;
  background: transparent;
}

.avatar {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  background: linear-gradient(145deg, #4a88f3, #2668d5);
  border: 3px solid #eaf1fd;
  border-radius: 11px;
}

.user-menu__text {
  display: flex;
  flex-direction: column;
  min-width: 70px;
  line-height: 1.35;
}

.user-menu__text strong {
  color: #263247;
  font-size: 12px;
  font-weight: 550;
}

.user-menu__text small {
  margin-top: 2px;
  color: #99a2b2;
  font-size: 9px;
}

.user-menu > .el-icon {
  color: #a5adba;
  font-size: 11px;
}

.notice-panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 2px 12px;
  border-bottom: 1px solid #edf0f5;
}

.notice-panel__head strong {
  font-size: 14px;
}

.notice-panel__head span {
  color: #3478f6;
  font-size: 11px;
}

.notice-item {
  display: flex;
  gap: 11px;
  padding: 13px 2px;
  border-bottom: 1px solid #f1f3f7;
}

.notice-item__dot {
  flex: 0 0 7px;
  width: 7px;
  height: 7px;
  margin-top: 7px;
  background: #3478f6;
  border-radius: 50%;
}

.notice-item__dot.is-warning {
  background: #ee993f;
}

.notice-item__dot.is-success {
  background: #20aa7e;
}

.notice-item p {
  color: #334056;
  font-size: 12px;
}

.notice-item small {
  color: #9aa4b3;
  font-size: 10px;
}

.notice-panel__all {
  width: 100%;
  padding: 12px 0 2px;
  color: #3478f6;
  font-size: 11px;
  background: transparent;
}

.main-content {
  width: 100%;
  max-width: 1720px;
  margin: 0 auto;
  padding: 26px 28px 18px;
}

.welcome-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 23px;
}

.eyebrow {
  margin-bottom: 5px;
  color: #3478f6;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 1.8px;
}

.welcome-row h1 {
  color: #172033;
  font-size: 24px;
  font-weight: 650;
  line-height: 1.35;
  letter-spacing: -0.4px;
}

.welcome-row__sub {
  margin-top: 6px;
  color: #8b95a6;
  font-size: 11px;
}

.welcome-row__actions {
  display: flex;
  gap: 10px;
  padding-bottom: 2px;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 16px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 9px;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.button:active {
  transform: translateY(1px);
}

.button--primary {
  color: #fff;
  background: linear-gradient(135deg, #3e83f7, #286de4);
  box-shadow: 0 6px 14px rgba(44, 112, 230, 0.2);
}

.button--primary:hover {
  background: linear-gradient(135deg, #3479eb, #205fd0);
  box-shadow: 0 8px 18px rgba(44, 112, 230, 0.27);
}

.button--secondary {
  color: #4c596e;
  background: #fff;
  border: 1px solid #e1e6ee;
}

.button--secondary:hover {
  color: #286de4;
  border-color: #b9cef3;
  box-shadow: 0 4px 12px rgba(30, 50, 80, 0.05);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.stat-card {
  --accent: #3478f6;
  --soft: #edf4ff;
  position: relative;
  min-width: 0;
  padding: 18px 19px 16px;
  overflow: hidden;
  background: #fff;
  border: 1px solid #e8edf4;
  border-radius: 13px;
  box-shadow: 0 3px 12px rgba(25, 43, 70, 0.025);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(25, 43, 70, 0.07);
}

.stat-card.is-violet {
  --accent: #7b61df;
  --soft: #f2effd;
}

.stat-card.is-orange {
  --accent: #e58b39;
  --soft: #fdf3e9;
}

.stat-card.is-green {
  --accent: #18a77b;
  --soft: #eaf8f3;
}

.stat-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  height: 38px;
  margin-bottom: 12px;
}

.stat-card__icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  color: var(--accent);
  background: var(--soft);
  border-radius: 11px;
}

.stat-card__spark {
  width: 82px;
  height: 33px;
  margin-top: 3px;
  color: var(--accent);
  opacity: 0.65;
}

.stat-card__label {
  color: #7f8a9d;
  font-size: 11px;
}

.stat-card__value {
  margin-top: 4px;
  overflow: hidden;
  color: #182237;
  font-size: clamp(20px, 1.65vw, 27px);
  font-weight: 680;
  line-height: 1.35;
  letter-spacing: -0.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-card__meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 9px;
  font-size: 10px;
}

.stat-card__meta span {
  padding: 1px 5px;
  color: #14906a;
  font-weight: 600;
  background: #edf8f4;
  border-radius: 4px;
}

.stat-card__meta span.negative {
  color: #df8440;
  background: #fdf4eb;
}

.stat-card__meta small {
  color: #a0a9b7;
  font-size: 10px;
}

.card {
  min-width: 0;
  background: #fff;
  border: 1px solid #e8edf4;
  border-radius: 13px;
  box-shadow: 0 3px 12px rgba(25, 43, 70, 0.025);
}

.card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.card__header h2 {
  color: #253047;
  font-size: 14px;
  font-weight: 620;
  line-height: 1.4;
}

.card__header p {
  margin-top: 4px;
  color: #98a2b2;
  font-size: 10px;
}

.overview-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(290px, 0.9fr);
  gap: 18px;
  margin-bottom: 18px;
}

.revenue-card {
  padding: 20px 21px 13px;
}

.segmented-control {
  display: flex;
  gap: 3px;
  padding: 3px;
  background: #f3f5f8;
  border-radius: 8px;
}

.segmented-control button {
  padding: 5px 10px;
  color: #8a94a5;
  font-size: 10px;
  background: transparent;
  border-radius: 6px;
}

.segmented-control button.active {
  color: #2f6ed9;
  font-weight: 500;
  background: #fff;
  box-shadow: 0 2px 6px rgba(35, 55, 85, 0.08);
}

.revenue-summary {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  margin-top: 19px;
}

.revenue-summary > div {
  display: flex;
  flex-direction: column;
}

.revenue-summary > div > span {
  color: #98a2b2;
  font-size: 9px;
}

.revenue-summary strong {
  margin-top: 2px;
  color: #1d2940;
  font-size: 23px;
  font-weight: 670;
  letter-spacing: -0.4px;
}

.growth-badge {
  margin-bottom: 4px;
  padding: 3px 7px;
  color: #15906a;
  font-size: 9px;
  background: #edf8f4;
  border-radius: 5px;
}

.chart-legend {
  display: flex;
  justify-content: flex-end;
  gap: 17px;
  margin-top: -20px;
  color: #8e98a8;
  font-size: 9px;
}

.chart-legend span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.chart-legend i {
  width: 13px;
  height: 2px;
  background: #3478f6;
  border-radius: 2px;
}

.chart-legend i.is-previous {
  height: 1px;
  background: repeating-linear-gradient(90deg, #b8c1ce 0 3px, transparent 3px 5px);
}

.line-chart {
  width: 100%;
  margin-top: 2px;
}

.line-chart svg {
  display: block;
  width: 100%;
  height: 238px;
  overflow: visible;
}

.chart-grid line {
  stroke: #edf0f5;
  stroke-width: 1;
  stroke-dasharray: 3 4;
}

.chart-grid text,
.chart-x-labels text {
  fill: #a1aab8;
  font-size: 9px;
  font-family: var(--mo-font);
}

.chart-line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.chart-line--current {
  stroke: #3478f6;
  stroke-width: 2.5;
}

.chart-line--previous {
  stroke: #bec6d2;
  stroke-width: 1.4;
  stroke-dasharray: 5 5;
}

.chart-point__hit {
  fill: transparent;
  cursor: pointer;
}

.chart-point__dot {
  fill: #fff;
  stroke: #3478f6;
  stroke-width: 2.5;
  transition: r 0.15s ease;
  pointer-events: none;
}

.chart-point:hover .chart-point__dot {
  r: 6;
}

.target-card {
  padding: 20px 20px 17px;
}

.text-button {
  padding: 0;
  color: #3478f6;
  font-size: 10px;
  background: transparent;
}

.text-button:hover {
  color: #1f5fc9;
}

.text-button--with-icon {
  display: flex;
  align-items: center;
  gap: 3px;
}

.target-ring-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 17px;
}

.target-ring {
  position: relative;
  display: grid;
  place-items: center;
  width: 144px;
  height: 144px;
  background: conic-gradient(#3478f6 0deg 259deg, #edf1f7 259deg 360deg);
  border-radius: 50%;
  transform: rotate(-35deg);
  box-shadow: 0 8px 25px rgba(52, 120, 246, 0.08);
}

.target-ring::before {
  position: absolute;
  width: 116px;
  height: 116px;
  content: "";
  background: #fff;
  border-radius: 50%;
}

.target-ring__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: rotate(35deg);
}

.target-ring__inner strong {
  color: #1f2d45;
  font-size: 31px;
  font-weight: 680;
  line-height: 1.2;
  letter-spacing: -1px;
}

.target-ring__inner strong span {
  margin-left: 2px;
  color: #3478f6;
  font-size: 15px;
}

.target-ring__inner small {
  margin-top: 3px;
  color: #98a2b2;
  font-size: 9px;
}

.target-ring__caption {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  margin-top: 9px;
  font-size: 9px;
}

.target-ring__caption span:first-child {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #576378;
}

.target-ring__caption i {
  width: 5px;
  height: 5px;
  background: #3478f6;
  border-radius: 50%;
}

.target-ring__caption span:last-child {
  color: #9ca6b5;
}

.channel-list {
  display: grid;
  gap: 12px;
  margin-top: 18px;
}

.channel-item__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 10px;
}

.channel-item__meta span {
  color: #657187;
}

.channel-item__meta strong {
  color: #3c485d;
  font-size: 10px;
  font-weight: 550;
}

.progress-track {
  height: 5px;
  overflow: hidden;
  background: #f0f2f6;
  border-radius: 5px;
}

.progress-track > span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.target-tip {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 17px;
  padding: 9px 10px;
  color: #67806f;
  font-size: 9px;
  line-height: 1.5;
  background: #f2f9f6;
  border-radius: 8px;
}

.target-tip .el-icon {
  flex: 0 0 auto;
  color: #20a77d;
  font-size: 13px;
}

.target-tip strong {
  color: #15906a;
  font-weight: 600;
}

.business-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(290px, 0.9fr);
  gap: 18px;
  align-items: start;
}

.orders-card {
  overflow: hidden;
}

.orders-card__header {
  padding: 20px 21px 13px;
}

.order-tabs {
  display: flex;
  gap: 20px;
  padding: 0 21px;
  overflow-x: auto;
  border-bottom: 1px solid #edf0f4;
}

.order-tabs button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  height: 39px;
  padding: 0;
  color: #8a95a6;
  font-size: 10px;
  white-space: nowrap;
  background: transparent;
}

.order-tabs button::after {
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 2px;
  content: "";
  background: transparent;
  border-radius: 2px;
}

.order-tabs button.active {
  color: #2e6fdc;
  font-weight: 550;
}

.order-tabs button.active::after {
  background: #3478f6;
}

.order-tabs button span {
  display: grid;
  place-items: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  color: #98a2b1;
  font-size: 8px;
  background: #f1f3f6;
  border-radius: 5px;
}

.order-tabs button.active span {
  color: #3478f6;
  background: #edf4ff;
}

.search-result-tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12px 21px 0;
  padding: 7px 10px;
  color: #6d7b91;
  font-size: 10px;
  background: #f5f8fd;
  border-radius: 7px;
}

.search-result-tip button {
  padding: 0;
  color: #3478f6;
  font-size: 10px;
  background: transparent;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
}

.order-table {
  width: 100%;
  min-width: 780px;
  margin-top: 4px;
  border-spacing: 0;
  border-collapse: collapse;
  text-align: left;
}

.order-table th {
  height: 38px;
  padding: 0 12px;
  color: #929dad;
  font-size: 9px;
  font-weight: 500;
  white-space: nowrap;
  background: #fafbfc;
  border-bottom: 1px solid #edf0f4;
}

.order-table th:first-child,
.order-table td:first-child {
  padding-left: 21px;
}

.order-table th:last-child,
.order-table td:last-child {
  padding-right: 21px;
}

.order-table td {
  height: 58px;
  padding: 8px 12px;
  color: #657187;
  font-size: 10px;
  white-space: nowrap;
  border-bottom: 1px solid #f0f2f5;
}

.order-table tbody tr {
  transition: background 0.15s ease;
}

.order-table tbody tr:hover {
  background: #fbfcfe;
}

.order-number {
  padding: 0;
  color: #3478f6;
  font-size: 10px;
  font-weight: 500;
  background: transparent;
}

.order-number:hover {
  text-decoration: underline;
}

.order-product {
  display: flex;
  flex-direction: column;
  max-width: 190px;
  line-height: 1.5;
}

.order-product strong {
  overflow: hidden;
  color: #3a465a;
  font-size: 10px;
  font-weight: 520;
  text-overflow: ellipsis;
}

.order-product span {
  margin-top: 2px;
  color: #a0a9b7;
  font-size: 9px;
}

.order-amount {
  color: #2d3a50 !important;
  font-weight: 570;
}

.order-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 7px;
  color: #8b95a5;
  font-size: 9px;
  background: #f2f4f7;
  border-radius: 5px;
}

.order-status i {
  width: 5px;
  height: 5px;
  background: currentColor;
  border-radius: 50%;
}

.order-status.is-review {
  color: #dc873d;
  background: #fdf4eb;
}

.order-status.is-processing {
  color: #3478df;
  background: #edf4fd;
}

.order-status.is-shipping {
  color: #7a61cf;
  background: #f2effb;
}

.order-status.is-done {
  color: #15906a;
  background: #edf8f4;
}

.order-time {
  color: #98a2b1 !important;
}

.row-action {
  padding: 0;
  color: #3478f6;
  font-size: 10px;
  background: transparent;
}

.empty-table {
  height: 150px !important;
  color: #9aa4b3 !important;
  text-align: center;
}

.orders-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 21px;
  color: #9ba5b4;
  font-size: 9px;
}

.pagination-preview {
  display: flex;
  gap: 4px;
}

.pagination-preview button {
  height: 25px;
  padding: 0 8px;
  color: #8994a5;
  font-size: 9px;
  background: #fff;
  border: 1px solid #e8ecf2;
  border-radius: 5px;
}

.pagination-preview button.active {
  color: #fff;
  background: #3478f6;
  border-color: #3478f6;
}

.pagination-preview button:disabled {
  color: #bdc4ce;
  background: #fafbfc;
}

.side-stack {
  display: grid;
  gap: 18px;
}

.tasks-card,
.inventory-card {
  padding: 19px 20px 16px;
}

.header-icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
}

.header-icon.is-blue {
  color: #3478f6;
  background: #edf4ff;
}

.header-icon.is-orange {
  color: #e68b3a;
  background: #fdf3e9;
}

.task-list {
  margin-top: 11px;
}

.task-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 0;
  border-bottom: 1px solid #f0f2f5;
}

.task-item:last-child {
  border-bottom: 0;
}

.task-item :deep(.el-checkbox) {
  height: 18px;
  margin-top: 2px;
}

.task-item :deep(.el-checkbox__inner) {
  width: 14px;
  height: 14px;
  border-radius: 4px;
}

.task-item :deep(.el-checkbox__inner::after) {
  left: 4px;
  top: 1px;
}

.task-item__content {
  min-width: 0;
}

.task-item__content p {
  color: #465267;
  font-size: 10px;
  line-height: 1.5;
  transition: color 0.15s ease;
}

.task-item__content > span {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 4px;
  color: #a0a9b6;
  font-size: 9px;
}

.task-item__content i {
  padding: 0 5px;
  color: #718097;
  font-size: 8px;
  font-style: normal;
  background: #f2f4f7;
  border-radius: 3px;
}

.task-item.done .task-item__content p {
  color: #acb4c0;
  text-decoration: line-through;
}

.full-text-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 30px;
  margin-top: 5px;
  color: #3478f6;
  font-size: 9px;
  background: #f7faff;
  border: 1px dashed #d6e3f8;
  border-radius: 7px;
}

.inventory-list {
  margin-top: 11px;
}

.inventory-item {
  padding: 11px 0;
  border-bottom: 1px solid #f0f2f5;
}

.inventory-item:last-child {
  padding-bottom: 1px;
  border-bottom: 0;
}

.inventory-item__top,
.inventory-item__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.inventory-item__top > div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.inventory-item__top strong {
  color: #465267;
  font-size: 10px;
  font-weight: 550;
}

.inventory-item__top span {
  margin-top: 3px;
  overflow: hidden;
  color: #a0a9b7;
  font-size: 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.inventory-item__top b {
  color: #e1873d;
  font-size: 15px;
  font-weight: 650;
}

.inventory-item__top b small {
  font-size: 8px;
  font-weight: 400;
}

.inventory-item__bottom {
  margin-top: 8px;
}

.progress-track.is-stock {
  flex: 1;
  height: 4px;
}

.progress-track.is-stock > span {
  background: linear-gradient(90deg, #f0ad65, #e78a3c);
}

.inventory-item__bottom button {
  padding: 0;
  color: #3478f6;
  font-size: 9px;
  background: transparent;
}

.inventory-item__bottom button:disabled {
  color: #20a77d;
}

.page-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 2px 2px;
  color: #a0a9b7;
  font-size: 9px;
}

.page-footer button {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0;
  color: #8d98a8;
  font-size: 9px;
  background: transparent;
}

.spinning {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-grid :deep(.el-input-number) {
  width: 100%;
}

.order-dialog :deep(.el-dialog__header) {
  padding-bottom: 16px;
  border-bottom: 1px solid #edf0f4;
}

.order-dialog :deep(.el-dialog__title) {
  color: #253047;
  font-size: 16px;
  font-weight: 600;
}

.order-dialog :deep(.el-form-item__label) {
  color: #536077;
  font-size: 12px;
}

.sidebar-overlay {
  display: none;
}

@media (max-width: 1260px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-card__value {
    font-size: 25px;
  }

  .topbar__date {
    display: none;
  }

  .overview-grid,
  .business-grid {
    grid-template-columns: minmax(0, 1.65fr) minmax(270px, 0.9fr);
  }

  .line-chart svg {
    height: 220px;
  }
}

@media (max-width: 1050px) {
  .dashboard {
    --sidebar-width: 214px;
  }

  .dashboard.is-collapsed {
    --sidebar-width: 74px;
  }

  .global-search {
    width: 190px;
  }

  .overview-grid,
  .business-grid {
    grid-template-columns: 1fr;
  }

  .target-card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 28px;
  }

  .target-card .card__header,
  .target-card .target-tip {
    grid-column: 1 / -1;
  }

  .target-ring-wrap {
    grid-row: span 2;
  }

  .channel-list {
    margin-top: 24px;
  }

  .side-stack {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 820px) {
  .dashboard,
  .dashboard.is-collapsed {
    display: block;
  }

  .sidebar {
    position: fixed;
    left: 0;
    width: 242px;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .sidebar.is-mobile-open {
    transform: translateX(0);
  }

  .sidebar-overlay {
    position: fixed;
    inset: 0;
    z-index: 45;
    display: block;
    background: rgba(11, 20, 35, 0.48);
    backdrop-filter: blur(2px);
  }

  .is-collapsed .brand__text,
  .is-collapsed .workspace-switch__text,
  .is-collapsed .workspace-switch__arrow,
  .is-collapsed .nav-item__label,
  .is-collapsed .nav-item__badge,
  .is-collapsed .help-card,
  .is-collapsed .sidebar-foot span:last-child {
    display: initial;
  }

  .is-collapsed .workspace-switch__text,
  .is-collapsed .brand__text {
    display: flex;
  }

  .is-collapsed .workspace-switch {
    justify-content: flex-start;
    padding: 10px 12px;
  }

  .is-collapsed .help-card {
    display: block;
  }

  .is-collapsed .nav-group__title {
    height: 22px;
    color: #5f6e87;
  }

  .is-collapsed .nav-item {
    justify-content: flex-start;
    padding: 0 13px;
  }

  .desktop-collapse {
    display: none;
  }

  .mobile-menu {
    display: grid;
  }

  .topbar {
    padding: 0 20px;
  }

  .main-content {
    padding: 23px 20px 16px;
  }

  .global-search {
    width: 210px;
  }
}

@media (max-width: 620px) {
  .topbar {
    height: 64px;
    padding: 0 14px;
  }

  .topbar__left {
    gap: 8px;
  }

  .topbar__right {
    gap: 8px;
  }

  .global-search,
  .topbar__divider,
  .user-menu__text,
  .user-menu > .el-icon {
    display: none;
  }

  .breadcrumb span,
  .breadcrumb i {
    display: none;
  }

  .main-content {
    padding: 19px 14px 15px;
  }

  .welcome-row {
    align-items: flex-start;
    margin-bottom: 18px;
  }

  .welcome-row h1 {
    font-size: 21px;
  }

  .welcome-row__sub {
    max-width: 270px;
    line-height: 1.7;
  }

  .welcome-row__actions {
    padding-top: 23px;
  }

  .welcome-row__actions .button--secondary {
    display: none;
  }

  .button {
    min-height: 36px;
    padding: 0 12px;
    font-size: 11px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .stat-card {
    display: grid;
    grid-template-columns: 1fr auto;
    padding: 16px 17px;
  }

  .stat-card__top {
    grid-column: 1 / -1;
    margin-bottom: 8px;
  }

  .stat-card__label {
    grid-column: 1;
  }

  .stat-card__value {
    grid-column: 1;
    font-size: 23px;
  }

  .stat-card__meta {
    grid-column: 2;
    grid-row: 2 / 4;
    align-self: end;
    margin-bottom: 5px;
  }

  .overview-grid,
  .business-grid,
  .side-stack {
    gap: 14px;
  }

  .revenue-card,
  .target-card,
  .tasks-card,
  .inventory-card {
    padding: 17px 15px;
  }

  .card__header h2 {
    font-size: 13px;
  }

  .segmented-control button {
    padding: 5px 7px;
    font-size: 9px;
  }

  .revenue-summary {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .revenue-summary strong {
    font-size: 21px;
  }

  .growth-badge {
    margin: 0;
  }

  .chart-legend {
    margin-top: 5px;
  }

  .line-chart {
    margin-right: -5px;
    margin-left: -5px;
    width: calc(100% + 10px);
  }

  .line-chart svg {
    height: auto;
    min-height: 190px;
  }

  .target-card {
    display: block;
  }

  .channel-list {
    margin-top: 18px;
  }

  .orders-card__header {
    padding: 17px 15px 12px;
  }

  .order-tabs {
    gap: 17px;
    padding: 0 15px;
  }

  .orders-card__footer {
    padding: 12px 15px;
  }

  .search-result-tip {
    margin-right: 15px;
    margin-left: 15px;
  }

  .side-stack {
    grid-template-columns: 1fr;
  }

  .page-footer {
    align-items: flex-start;
    flex-direction: column;
    gap: 7px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
</style>
