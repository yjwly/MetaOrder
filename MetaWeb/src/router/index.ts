// ================================================================
// router/index.ts —— 路由配置
//
// 路由就是"网址和页面的对应关系"：
//   访问 /login          → 显示登录页
//   访问 /system/user    → 显示用户管理页
// 另外配了一个"守卫"，没登录的人一律被赶回登录页
// ================================================================

import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  // history 模式：网址是 /system/user 这种干净的，不会带 # 号
  history: createWebHistory(),

  // routes 就是一张对照表
  routes: [
    // ---------- 第一层：登录页（不需要登录就能进） ----------
    {
      path: '/login', // 网址路径
      name: 'Login', // 路由名字，跳转时可以用名字代替路径
      // 懒加载：只有访问这个页面时才去下载它的代码，首屏更快
      component: () => import('@/views/login/index.vue'),
      meta: { title: '登录' }, // meta 是自定义信息，这里存页面标题
    },

    // ---------- 第二层：登录之后的主界面（带左侧菜单的框架页） ----------
    {
      path: '/',
      // 这个组件就是"框架"：左边菜单 + 顶部栏 + 中间内容区
      component: () => import('@/layout/index.vue'),
      // 访问 / 时自动跳到用户管理页
      redirect: '/system/user',

      // children 是嵌在框架里的页面，会显示在中间的内容区
      children: [
        {
          path: 'system/user',
          name: 'UserManage',
          component: () => import('@/views/system/user/index.vue'),
          meta: { title: '用户管理', parent: '系统管理' },
        },
        {
          path: 'system/role',
          name: 'RoleManage',
          component: () => import('@/views/system/role/index.vue'),
          meta: { title: '角色管理', parent: '系统管理' },
        },
      ],
    },

    // ---------- 兜底：用户乱输网址时，统一送回首页 ----------
    {
      path: '/:pathMatch(.*)*', // 这个写法表示"匹配任意路径"
      redirect: '/',
    },
  ],
})

// ================================================================
// 全局前置守卫：每次跳转页面之前都会先跑这个函数
// to 是"要去哪"，返回值决定放不放行
// ================================================================
router.beforeEach((to) => {
  // 从本地存储看有没有登录令牌
  const token = localStorage.getItem('access_token')

  // 没令牌还想进内页 → 强制跳登录页
  if (!token && to.path !== '/login') {
    return { path: '/login' }
  }

  // 已经登录了还想去登录页 → 直接回首页，避免重复登录
  if (token && to.path === '/login') {
    return { path: '/' }
  }

  // 什么都不返回 = 允许通过
})

export default router
