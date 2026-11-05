// ================================================================
// vite.config.ts —— 前端构建工具的配置
//
// 这个文件决定三件事：
//   1. 用哪个插件解析 .vue 文件
//   2. 代码里写 @/xxx 时，实际指的是哪个目录
//   3. 开发时 /api 开头的请求转发给谁（解决跨域）
// ================================================================

import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  // Vue 插件：没有它，浏览器不认识 .vue 文件
  plugins: [vue()],

  resolve: {
    alias: {
      // 路径别名：以后代码里写 '@/api/system' 就等于写 './src/api/system'
      // 好处是不用一路写一堆 ../../，而且换目录时只改这一处
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  server: {
    // 开发服务器端口，跑起来就是 http://localhost:5173
    port: 5173,

    // ---------------- 代理：这是整套前端能跑通的关键 ----------------
    // 浏览器直接请求 5001/5002 会被跨域拦住（端口不一样）。
    // 这里把 /api 开头的请求全部转发到 8080 网关，
    // 因为请求是从 5173 发出的，浏览器认为"同源"，就没有跨域问题了。
    // 到了生产环境，这活儿交给 Nginx 干。
    proxy: {
      '/api': {
        target: 'http://localhost:8080', // 转发目标：你的 YARP 网关
        changeOrigin: true, // 把请求头里的 Host 改成目标地址，后端校验不会出问题
      },
    },
  },
})
