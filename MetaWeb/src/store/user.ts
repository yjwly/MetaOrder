// ================================================================
// store/user.ts —— 当前登录用户的状态（令牌、姓名）
//
// 为什么要用 store：令牌很多页面都要用，放全局一份最省事。
// 为什么要存 localStorage：浏览器一刷新，内存里的变量就没了，
// 存到本地存储里，刷新页面后还能自动读回来。
// ================================================================

import { ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * defineStore 第一个参数 'user' 是这个仓库的唯一名字
 * 第二个参数是 setup 写法（和写普通组件一样），最后 return 什么就是对外暴露什么
 */
export const useUserStore = defineStore('user', () => {
  // ---------------- 状态：这三个值会被整个应用共享 ----------------

  // 短期令牌：调接口时放在请求头里
  // 初始值从 localStorage 读，这样刷新页面后不用重新登录
  const accessToken = ref(localStorage.getItem('access_token') || '')

  // 长期令牌：短期令牌过期时用它换新的
  const refreshToken = ref(localStorage.getItem('refresh_token') || '')

  // 用户名：顶栏显示"当前登录人"用
  const realName = ref(localStorage.getItem('real_name') || '')

  // ---------------- 方法：修改上面这些值 ----------------

  /**
   * 保存登录返回的两个令牌
   * 同时写两份：一份在内存里（页面用），一份在 localStorage（防刷新丢）
   */
  function setToken(access: string, refresh: string) {
    accessToken.value = access
    refreshToken.value = refresh
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
  }

  /**
   * 保存用户名
   */
  function setRealName(name: string) {
    realName.value = name
    localStorage.setItem('real_name', name)
  }

  /**
   * 退出登录时清空
   * 内存和 localStorage 都要清，不然下次打开还显示已登录
   */
  function clear() {
    accessToken.value = ''
    refreshToken.value = ''
    realName.value = ''
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('real_name')
  }

  // 把状态和方法暴露出去，其他文件 useUserStore() 之后就能直接用
  return { accessToken, refreshToken, realName, setToken, setRealName, clear }
})
