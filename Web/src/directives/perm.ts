import type { App, Directive } from 'vue'
import { usePermissionStore } from '@/store/permission'

/** 用法：<el-button v-perm="'system:user:add'">新增</el-button> */
const perm: Directive<HTMLElement, string> = {
  mounted(el, binding) {
    const codes = usePermissionStore().buttonCodes
    if (!codes.has(binding.value)) el.parentElement?.removeChild(el)
  }
}

export default {
  install(app: App) {
    app.directive('perm', perm)
  }
}
