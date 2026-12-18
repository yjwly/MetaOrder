import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes: RouteRecordRaw[] = [
  { path: '/login', name: 'login', component: () => import('@/views/login/index.vue'), meta: { public: true } },
  { path: '/register', name: 'register', component: () => import('@/views/register/index.vue'), meta: { public: true } },
  // devPreview：仅开发环境免登录访问，方便后端未启动时预览工作台 UI
  { path: '/', name: 'home', component: () => import('@/views/home/index.vue'), meta: { devPreview: true } },
  { path: '/demo/list', name: 'demo-list', component: () => import('@/views/demo/list/index.vue'), meta: { public: true } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
  // 业务路由由菜单动态注入，见 src/router/dynamic.ts
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const user = useUserStore()
  const devPreview = import.meta.env.DEV && to.meta.devPreview
  if (!to.meta.public && !user.accessToken && !devPreview) return { path: '/login' }
  if (to.meta.public && user.accessToken) return { path: '/' }
  return true
})

export default router
