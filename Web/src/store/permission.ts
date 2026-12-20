import { defineStore } from 'pinia'
import type { SysButton, SysMenu } from '@/api/types'

/**
 * 权限中心：菜单树 + 按钮码集合。
 * 数据来源：
 *   GET /api/system/menu/getmenusbyuserid/{userId}
 *   GET /api/system/rolepermission/button/{roleId}（按角色聚合后取并集）
 */
export const usePermissionStore = defineStore('permission', {
  state: () => ({
    menus: [] as SysMenu[],
    buttonCodes: new Set<string>(),
    loaded: false
  }),
  actions: {
    setMenus(menus: SysMenu[]) {
      this.menus = menus
    },
    setButtons(buttons: SysButton[]) {
      this.buttonCodes = new Set(buttons.map((b) => b.code))
    },
    has(code: string) {
      return this.buttonCodes.has(code)
    },
    reset() {
      this.$reset()
    }
  }
})
