import type { RouteRecordRaw } from 'vue-router'
import type { SysMenu } from '@/api/types'

/** views 目录下的所有页面，按路径索引，供菜单 url 直接映射 */
const modules = import.meta.glob('../views/**/*.vue')

/** 平铺菜单 → 树 */
export function buildMenuTree(list: SysMenu[], parentId = '0'): SysMenu[] {
  return list
    .filter((m) => m.parentId === parentId)
    .sort((a, b) => a.sort - b.sort)
    .map((m) => ({ ...m, children: buildMenuTree(list, m.id) }))
}

/** 菜单 → 路由：约定 sys_menu.url 与 views 目录同构，例如 /system/user */
export function buildRoutes(list: SysMenu[]): RouteRecordRaw[] {
  return list
    .filter((m) => !!m.url)
    .map((m) => {
      const loader = modules[`../views${m.url}.vue`]
      if (!loader) {
        console.warn(`[menu] 未找到 ${m.url} 对应的页面组件，请检查 views 目录`)
      }
      return {
        path: m.url!,
        name: `menu_${m.id}`,
        component: loader ?? (() => import('@/views/login/index.vue')),
        meta: { title: m.name, icon: m.icon }
      } satisfies RouteRecordRaw
    })
}
