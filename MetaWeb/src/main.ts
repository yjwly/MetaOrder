// ================================================================
// main.ts —— 整个前端的启动入口
// 浏览器先执行这个文件，它把 Vue 应用装起来并挂到页面上
// ================================================================

import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import pinia from './store'
import './style.css'

// 创建一个 Vue 应用，App.vue 是根组件
const app = createApp(App)

// ---------- 依次装上三个东西 ----------
// 1. Element Plus 组件库（表格、按钮、弹窗这些都靠它）
//    locale: zhCn 表示用中文，分页器会显示"共 10 条"而不是英文
app.use(ElementPlus, { locale: zhCn })

// 2. Pinia 状态管理（全局共享数据）
app.use(pinia)

// 3. 路由（决定显示哪个页面）
app.use(router)

// 把应用挂到 index.html 里的 <div id="app"> 上
app.mount('#app')
