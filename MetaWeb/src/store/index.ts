// ================================================================
// store/index.ts —— Pinia 的实例
// Pinia 是 Vue3 的状态管理工具，简单说就是"全局共享的数据仓库"
// 这里只创建一个实例，main.ts 里 app.use(pinia) 装上它
// ================================================================

import { createPinia } from 'pinia'

// 创建唯一的 Pinia 实例
const pinia = createPinia()

// 导出给 main.ts 使用
export default pinia
