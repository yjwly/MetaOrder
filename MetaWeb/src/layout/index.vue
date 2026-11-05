<!-- ================================================================
  layout/index.vue —— ERP 风格主框架（mega menu 版）

  参考截图：左侧深色一级菜单 + 悬停弹出巨型二级面板（按业务分组）
================================================================ -->

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import {
  Search,
  User,
  Avatar,
  Goods,
  ShoppingCart,
  Box,
  Files,
  Tools,
  Money,
  Tickets,
  Setting,
  Monitor,
  ChatDotRound,
  Bell,
  QuestionFilled,
  FullScreen,
  Close,
  HomeFilled,
  Expand,
  Fold,
  Promotion,
  ArrowRight,
} from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import { useTagsViewStore } from '@/store/tagsView'
import { logout } from '@/api/auth'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const tagsViewStore = useTagsViewStore()

// 侧边栏折叠状态
const isCollapse = ref(false)

/**
 * 菜单数据结构：一级菜单 → 多个分组 → 每个分组有标题和子项
 */
interface ChildItem {
  index: string
  title: string
}
interface MenuGroup {
  title: string
  items: ChildItem[]
}
interface FirstMenu {
  index: string
  title: string
  icon: any
  groups?: MenuGroup[] // 有 mega menu 的一级菜单
}

/**
 * 完整的 ERP 菜单数据（按截图还原分组结构）
 */
const menus: FirstMenu[] = [
  {
    index: '/sale',
    title: '销售管理',
    icon: Promotion,
    groups: [
      {
        title: '订单管理',
        items: [
          { index: '/system/user', title: '销售订单' },
          { index: '/system/role', title: '销售订单查询' },
        ],
      },
      {
        title: '出货管理',
        items: [
          { index: '/system/user', title: '零售单' },
          { index: '/system/user', title: '零售退货单' },
          { index: '/system/user', title: '销售出库单' },
          { index: '/system/user', title: '销售退货单' },
          { index: '/system/user', title: '销售换货单' },
        ],
      },
      {
        title: '价格策略',
        items: [
          { index: '/system/user', title: '价格档案' },
          { index: '/system/user', title: '价格跟踪查询' },
          { index: '/system/user', title: '记忆价查询' },
        ],
      },
      {
        title: '促销策略',
        items: [
          { index: '/system/user', title: '商品特价促销' },
          { index: '/system/user', title: '商品打折促销' },
          { index: '/system/user', title: '满减促销策略' },
        ],
      },
      {
        title: '报表',
        items: [
          { index: '/system/user', title: '商品销售统计' },
          { index: '/system/user', title: '客户销售统计' },
          { index: '/system/user', title: '职员销售统计' },
          { index: '/system/user', title: '销售毛利分析表' },
          { index: '/system/user', title: '销售排行榜统计' },
          { index: '/system/user', title: '销售汇总表' },
        ],
      },
    ],
  },
  {
    index: '/purchase',
    title: '采购管理',
    icon: ShoppingCart,
    groups: [
      {
        title: '采购单据',
        items: [
          { index: '/system/user', title: '采购订单' },
          { index: '/system/user', title: '采购入库单' },
          { index: '/system/user', title: '采购退货单' },
        ],
      },
      {
        title: '供应商',
        items: [
          { index: '/system/user', title: '供应商档案' },
          { index: '/system/user', title: '供应商应付款' },
        ],
      },
      {
        title: '报表',
        items: [
          { index: '/system/user', title: '采购统计' },
          { index: '/system/user', title: '采购到货查询' },
        ],
      },
    ],
  },
  {
    index: '/warehouse',
    title: '仓储管理',
    icon: Box,
    groups: [
      {
        title: '库存单据',
        items: [
          { index: '/system/user', title: '其他入库单' },
          { index: '/system/user', title: '其他出库单' },
          { index: '/system/user', title: '调拨单' },
          { index: '/system/user', title: '盘点单' },
        ],
      },
      {
        title: '查询',
        items: [
          { index: '/system/user', title: '库存查询' },
          { index: '/system/user', title: '批次跟踪' },
        ],
      },
    ],
  },
  {
    index: '/stock',
    title: '库存管理',
    icon: Files,
    groups: [
      {
        title: '库存报表',
        items: [
          { index: '/system/user', title: '库存汇总表' },
          { index: '/system/user', title: '库存明细账' },
          { index: '/system/user', title: '库存预警' },
        ],
      },
    ],
  },
  { index: '/production', title: '生产管理', icon: Tools },
  { index: '/finance', title: '财务管理', icon: Money },
  { index: '/ledger', title: '总账管理', icon: Tickets },
  { index: '/base', title: '基础资料', icon: Setting },
  {
    index: '/system2',
    title: '系统管理',
    icon: Monitor,
    groups: [
      {
        title: '权限管理',
        items: [
          { index: '/system/user', title: '用户管理' },
          { index: '/system/role', title: '角色管理' },
        ],
      },
      {
        title: '系统配置',
        items: [
          { index: '/system/user', title: '菜单管理' },
          { index: '/system/user', title: '字典管理' },
          { index: '/system/user', title: '参数设置' },
        ],
      },
      {
        title: '日志监控',
        items: [
          { index: '/system/user', title: '登录日志' },
          { index: '/system/user', title: '操作日志' },
          { index: '/system/user', title: '在线用户' },
        ],
      },
    ],
  },
  { index: '/operation', title: '运营管理', icon: ChatDotRound },
]

// 当前悬停的一级菜单（控制 mega menu 显示）
const hoverMenu = ref<string | null>(null)
const hideTimer = ref<ReturnType<typeof setTimeout> | null>(null)

/** 鼠标移入一级菜单 */
function onMenuEnter(index: string) {
  if (hideTimer.value) {
    clearTimeout(hideTimer.value)
    hideTimer.value = null
  }
  hoverMenu.value = index
}

/** 鼠标移出侧边栏 */
function onMenuLeave() {
  if (hideTimer.value) clearTimeout(hideTimer.value)
  hideTimer.value = setTimeout(() => {
    hoverMenu.value = null
  }, 200)
}

/** 点击二级菜单项 → 跳转 */
function handleChildClick(index: string) {
  hoverMenu.value = null
  router.push(index)
}

/** 当前悬停的一级菜单对象（用 computed 代替模板里的 v-for + v-if） */
const currentHoverMenu = computed(() => {
  if (!hoverMenu.value) return null
  return menus.find((m) => m.index === hoverMenu.value) || null
})

// 当前激活的菜单路径
const activeMenu = computed(() => route.path)

/**
 * 面包屑计算：从 route.matched 里提取层级
 * 格式：[{ title: '首页', path: '/' }, { title: '系统管理' }, { title: '用户管理' }]
 */
const breadcrumbs = computed(() => {
  const crumbs: { title: string; path?: string }[] = [{ title: '首页', path: '/' }]

  const meta = route.meta as { title?: string; parent?: string } | undefined

  // 如果有父级（一级菜单名），加上
  if (meta?.parent) {
    crumbs.push({ title: meta.parent })
  }

  // 最后加上当前页面
  const title = meta?.title
  if (title) {
    crumbs.push({ title })
  }

  return crumbs
})

// 当前页面标题
const pageTitle = computed(() => String(route.meta.title ?? ''))

// 显示的用户名
const displayName = computed(() => userStore.realName || '超级用户')

// ---------- 多标签页 ----------

watch(
  () => route.path,
  () => {
    tagsViewStore.addTag({
      path: route.path,
      title: pageTitle.value,
    })
  },
  { immediate: true },
)

function switchTag(path: string) {
  if (path !== route.path) router.push(path)
}

function closeTag(path: string) {
  if (tagsViewStore.tags.length <= 1) return
  tagsViewStore.removeTag(path)
  if (path === route.path) {
    const lastTag = tagsViewStore.tags[tagsViewStore.tags.length - 1]
    if (lastTag) router.push(lastTag.path)
  }
}

// ---------- 退出登录 ----------

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定退出登录吗？', '提示', { type: 'warning' })
  } catch {
    return
  }
  try {
    if (userStore.refreshToken) await logout('web', userStore.refreshToken)
  } catch {
    /* 忽略 */
  }
  userStore.clear()
  router.push('/login')
}

function toggleCollapse() {
  isCollapse.value = !isCollapse.value
}
</script>

<template>
  <el-container class="layout">
    <!-- ==================== 左侧边栏 ==================== -->
    <el-aside :width="isCollapse ? '60px' : '220px'" class="aside" @mouseleave="onMenuLeave">
      <!-- Logo 区 -->
      <div class="logo">
        <div class="logo-icon">
          <Avatar :size="28" />
        </div>
        <transition name="fade">
          <span v-show="!isCollapse" class="logo-text">管家婆ERP</span>
        </transition>
      </div>

      <!-- 搜索框 -->
      <div class="sidebar-search" v-show="!isCollapse">
        <el-input
          placeholder="功能搜索"
          size="small"
          :prefix-icon="Search"
          clearable
        />
      </div>

      <!-- 一级菜单列表 -->
      <el-scrollbar class="menu-scroll">
        <div class="menu-list">
          <div
            v-for="m in menus"
            :key="m.index"
            class="menu-item"
            :class="{
              active: activeMenu.startsWith(m.index),
              hover: hoverMenu === m.index,
            }"
            @mouseenter="onMenuEnter(m.index)"
          >
            <el-icon :size="18"><component :is="m.icon" /></el-icon>
            <transition name="fade">
              <span v-show="!isCollapse" class="menu-title">{{ m.title }}</span>
            </transition>
          </div>
        </div>
      </el-scrollbar>

      <!-- 底部用户信息 -->
      <div class="sidebar-user">
        <el-avatar :size="32" class="user-avatar">
          <el-icon :size="18"><User /></el-icon>
        </el-avatar>
        <transition name="fade">
          <div v-show="!isCollapse" class="user-info">
            <div class="user-name">{{ displayName }}</div>
            <div class="user-role">超级管理员</div>
          </div>
        </transition>
      </div>

      <!-- ==================== Mega Menu 弹出面板 ==================== -->
      <div
        v-if="!isCollapse && currentHoverMenu"
        class="mega-menu"
        @mouseenter="onMenuEnter(hoverMenu!)"
        @mouseleave="onMenuLeave"
      >
          <div v-if="currentHoverMenu.groups && currentHoverMenu.groups.length" class="mega-content">
            <div class="mega-title">{{ currentHoverMenu.title }}</div>
            <div class="mega-groups">
              <div v-for="g in currentHoverMenu.groups" :key="g.title" class="mega-group">
                <div class="group-title">{{ g.title }}</div>
                <div class="group-items">
                  <div
                    v-for="item in g.items"
                    :key="item.index + item.title"
                    class="group-item"
                    :class="{ active: activeMenu === item.index }"
                    @click="handleChildClick(item.index)"
                  >
                    {{ item.title }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="mega-simple">
            <div class="simple-title">{{ currentHoverMenu.title }}</div>
            <div class="simple-tip">该模块暂未配置子菜单</div>
          </div>
        </div>
    </el-aside>

    <!-- ==================== 右侧主区域 ==================== -->
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="header" height="48px">
        <!-- 左侧：折叠按钮 + 搜索 -->
        <div class="header-left">
          <div class="collapse-btn" @click="toggleCollapse">
            <el-icon :size="18">
              <Expand v-if="isCollapse" />
              <Fold v-else />
            </el-icon>
          </div>
          <el-input
            placeholder="功能搜索"
            size="small"
            :prefix-icon="Search"
            clearable
            class="header-search"
          />
        </div>

        <!-- 中间：Tab 标签页 -->
        <div class="tabs-bar">
          <el-scrollbar class="tabs-scroll">
            <div class="tabs-list">
              <div
                class="tab-item"
                :class="{ active: route.path === '/system/user' }"
                @click="switchTag('/system/user')"
              >
                <el-icon :size="14"><HomeFilled /></el-icon>
                <span>我的工作台</span>
              </div>

              <div
                v-for="tag in tagsViewStore.tags"
                :key="tag.path"
                class="tab-item"
                :class="{ active: tag.path === route.path }"
                @click="switchTag(tag.path)"
              >
                <span>{{ tag.title }}</span>
                <el-icon
                  class="tab-close"
                  :size="12"
                  @click.stop="closeTag(tag.path)"
                >
                  <Close />
                </el-icon>
              </div>
            </div>
          </el-scrollbar>
        </div>

        <!-- 右侧：图标组 + 用户 -->
        <div class="header-right">
          <div class="header-icon ai-btn">
            <el-icon :size="16"><ChatDotRound /></el-icon>
            <span>AI提问</span>
          </div>
          <div class="header-icon" title="消息">
            <el-icon :size="16"><ChatDotRound /></el-icon>
          </div>
          <div class="header-icon" title="通知">
            <el-icon :size="16"><Bell /></el-icon>
          </div>
          <div class="header-icon" title="设置">
            <el-icon :size="16"><Setting /></el-icon>
          </div>
          <div class="header-icon" title="帮助">
            <el-icon :size="16"><QuestionFilled /></el-icon>
          </div>
          <div class="header-icon" title="全屏">
            <el-icon :size="16"><FullScreen /></el-icon>
          </div>

          <!-- 用户下拉 -->
          <el-dropdown trigger="click" @command="(cmd: string) => cmd === 'logout' && handleLogout()">
            <div class="header-user">
              <span class="user-label">操作人：</span>
              <span class="user-name">{{ displayName }}</span>
              <el-icon :size="12"><Monitor /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="settings">账户设置</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 面包屑栏 -->
      <div class="breadcrumb-bar">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item
            v-for="(crumb, i) in breadcrumbs"
            :key="i"
            :to="crumb.path ? { path: crumb.path } : undefined"
          >
            <el-icon v-if="i === 0" :size="12" style="margin-right: 4px">
              <HomeFilled />
            </el-icon>
            {{ crumb.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <!-- 内容区 -->
      <el-main class="main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
/* ============ 整体 ============ */
.layout {
  height: 100%;
}

/* ============ 侧边栏 ============ */
.aside {
  background: #1e293b;
  display: flex;
  flex-direction: column;
  transition: width 0.28s ease;
  overflow: visible; /* 允许 mega menu 溢出 */
  position: relative;
  z-index: 100;
}

/* Logo */
.logo {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.logo-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  background: linear-gradient(135deg, #38bdf8, #0ea5e9);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.logo-text {
  color: #e2e8f0;
  font-weight: 600;
  font-size: 15px;
  white-space: nowrap;
}

/* 侧边栏搜索 */
.sidebar-search {
  padding: 12px 14px;
  flex-shrink: 0;
}

/* 菜单滚动区 */
.menu-scroll {
  flex: 1;
  overflow: hidden;
}

/* 一级菜单列表（不用 el-menu，自己写） */
.menu-list {
  padding: 8px 10px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 12px;
  border-radius: 6px;
  cursor: pointer;
  color: #94a3b8;
  font-size: 13px;
  margin-bottom: 2px;
  transition: all 0.15s;
  white-space: nowrap;
}

.menu-item:hover,
.menu-item.hover {
  background: rgba(56, 189, 248, 0.12);
  color: #e2e8f0;
}

.menu-item.active {
  background: linear-gradient(135deg, #38bdf8, #0ea5e9);
  color: #fff;
  box-shadow: 0 2px 8px rgba(14, 165, 233, 0.4);
}

.menu-title {
  flex: 1;
}

/* 底部用户 */
.sidebar-user {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.user-avatar {
  background: #334155;
  color: #94a3b8;
  flex-shrink: 0;
}

.user-info {
  overflow: hidden;
}

.user-name {
  color: #e2e8f0;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  color: #64748b;
  font-size: 11px;
}

/* ============ Mega Menu 弹出面板 ============ */
.mega-menu {
  position: absolute;
  left: 100%;
  top: 0;
  bottom: 0;
  width: 620px;
  background: #fff;
  box-shadow: 8px 0 24px rgba(0, 0, 0, 0.1);
  border-radius: 0 4px 4px 0;
  overflow-y: auto;
  z-index: 200;
}

.mega-content {
  padding: 16px 20px;
}

.mega-title {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  padding-bottom: 10px;
  margin-bottom: 14px;
  border-bottom: 1px solid #e2e8f0;
}

.mega-groups {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
}

.mega-group {
  width: 33.333%;
  padding: 0 14px 18px 0;
  box-sizing: border-box;
}

.group-title {
  font-size: 13px;
  font-weight: 600;
  color: #0ea5e9;
  padding: 6px 0 8px;
}

.group-items {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.group-item {
  font-size: 12px;
  color: #475569;
  padding: 5px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.group-item:hover {
  background: #f1f5f9;
  color: #0ea5e9;
}

.group-item.active {
  background: #eff6ff;
  color: #0ea5e9;
  font-weight: 500;
}

/* 简单面板（没有分组的菜单） */
.mega-simple {
  padding: 40px;
  text-align: center;
}

.simple-title {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 8px;
}

.simple-tip {
  font-size: 12px;
  color: #94a3b8;
}

/* mega menu 过渡动画 */
.mega-enter-active,
.mega-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.mega-enter-from,
.mega-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}
.mega-enter-to,
.mega-leave-from {
  opacity: 1;
  transform: translateX(0);
}

/* ============ 顶部导航 ============ */
.header {
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 16px;
  flex-shrink: 0;
  z-index: 50;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  color: #64748b;
  transition: all 0.2s;
}

.collapse-btn:hover {
  background: #f1f5f9;
  color: #0ea5e9;
}

.header-search {
  width: 220px;
}

/* Tab 标签 */
.tabs-bar {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
}

.tabs-scroll {
  width: 100%;
}

.tabs-list {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 4px;
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 12px;
  color: #64748b;
  background: #f8fafc;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.tab-item:hover {
  color: #0ea5e9;
  background: #eff6ff;
}

.tab-item.active {
  color: #0ea5e9;
  background: #eff6ff;
  border-color: #bfdbfe;
}

.tab-close {
  border-radius: 50%;
  padding: 2px;
  transition: all 0.15s;
}

.tab-close:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

/* 右侧图标组 */
.header-right {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.header-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  color: #64748b;
  transition: all 0.2s;
}

.header-icon:hover {
  background: #f1f5f9;
  color: #0ea5e9;
}

.ai-btn {
  padding: 0 10px;
  width: auto;
  gap: 4px;
  background: linear-gradient(135deg, #38bdf8, #0ea5e9);
  color: #fff;
  font-size: 12px;
  font-weight: 500;
}

.ai-btn:hover {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #fff;
}

.header-user {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  color: #475569;
  font-size: 12px;
  transition: all 0.2s;
}

.header-user:hover {
  background: #f1f5f9;
}

.header-user .user-label {
  color: #94a3b8;
}

.header-user .user-name {
  color: #0f172a;
  font-weight: 500;
}

/* ============ 面包屑栏 ============ */
.breadcrumb-bar {
  height: 36px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  padding: 0 20px;
  flex-shrink: 0;
}

.breadcrumb-bar :deep(.el-breadcrumb) {
  font-size: 12px;
}

.breadcrumb-bar :deep(.el-breadcrumb__inner) {
  color: #64748b;
}

.breadcrumb-bar :deep(.el-breadcrumb__inner.is-link) {
  color: #0ea5e9;
  font-weight: 500;
}

.breadcrumb-bar :deep(.el-breadcrumb__separator) {
  color: #cbd5e1;
  margin: 0 6px;
}

/* ============ 内容区 ============ */
.main {
  padding: 16px;
  background: #f1f5f9;
  overflow-y: auto;
}

/* ============ 过渡动画 ============ */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
