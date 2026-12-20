import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

export function createApp() {
  const app = createSSRApp(App)
  app.use(createPinia())

  app.config.errorHandler = (err, _vm, info) => {
    console.error('[global error]', info, err)
  }

  return { app }
}
