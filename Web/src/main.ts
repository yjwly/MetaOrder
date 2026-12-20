import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPersist from 'pinia-plugin-persistedstate'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import './styles/index.css'
import './styles/auth.css'
import App from './App.vue'
import router from './router'
import perm from './directives/perm'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPersist)

app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: zhCn })
app.use(perm)

app.config.errorHandler = (err, _instance, info) => {
  console.error('[global error]', info, err)
}

app.mount('#app')
