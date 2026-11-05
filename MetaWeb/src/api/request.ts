// ================================================================
// request.ts —— 全项目所有 HTTP 请求的统一出口
//
// 它解决三个麻烦：
//   1. 每个请求自动带上登录令牌，不用每个页面手动加
//   2. 后端返回 { code, message, data } 这种"外壳"，这里统一拆掉，
//      页面里拿到的直接就是数据本身
//   3. 请求失败时统一弹提示，页面里不用自己写一堆 try/catch 弹窗
// ================================================================

import axios from 'axios'
import { ElMessage } from 'element-plus'

// ---------------- 类型定义：把后端的数据结构写成 TS 类型 ----------------

/**
 * 后端统一返回外壳（对应 C# 的 SharedKernel.ApiResult）
 * 重点：后端约定 code = 0 才是成功，不是 HTTP 的 200
 */
export interface ApiResult<T = unknown> {
  code: number // 0 = 成功；1001 未登录、1002 无权限、500 服务器错误……
  message: string // 给用户看的提示文字
  data: T // 真正的业务数据
  success: boolean // 后端自己算的，等价于 code === 0
  timestamp: number // 服务器时间戳，调试时用
}

/**
 * 分页返回结构（对应 C# 的 SharedKernel.PagedResult<T>）
 * 后端查列表统一返回这个形状
 */
export interface PagedResult<T> {
  items: T[] // 当前页的数据列表
  total: number // 总条数，分页器要用它算总页数
  pageIndex: number // 当前第几页（从 1 开始）
  pageSize: number // 每页几条
  totalPages: number // 总页数
  hasNext: boolean // 还有没有下一页（小程序上拉加载用）
}

/**
 * 分页查询参数基类（对应 C# 的 SharedKernel.PagedQuery）
 * 各个查询参数都继承它，所以都有这三个字段
 */
export interface PagedQuery {
  pageIndex?: number // 第几页，不传后端默认 1
  pageSize?: number // 每页几条，不传后端默认 20
  keyword?: string // 模糊搜索关键字
}

// ---------------- 创建 axios 实例：以后所有请求都从它发出 ----------------

const request = axios.create({
  // baseURL 是"公共前缀"。设成 /api 之后，
  // 请求写成 '/auth/login' 实际访问的就是 /api/auth/login
  // 这个 /api 会被 vite.config.ts 里的代理转发到 8080 网关
  baseURL: '/api',
  // 超时时间 15 秒，超过就报错，避免页面一直转圈
  timeout: 15000,
})

// ---------------- 请求拦截器：请求发出去之前，先统一加工一下 ----------------

request.interceptors.request.use((config) => {
  // 从浏览器本地存储里取出登录时存下的令牌
  const token = localStorage.getItem('access_token')
  if (token) {
    // 按 JWT 的标准格式放在 Authorization 头里，后端靠这个认出你是谁
    config.headers.Authorization = `Bearer ${token}`
  }
  // 加工完必须 return，否则请求发不出去
  return config
})

// ---------------- 响应拦截器：后端返回之后，先统一处理一遍 ----------------

request.interceptors.response.use(
  // 第一个函数处理"成功的响应"（HTTP 200 的情况）
  (response): any => {
    const body = response.data

    // 情况一：这个响应有 code 字段，说明是标准 ApiResult 外壳
    if (body && typeof body.code === 'number') {
      // code 不是 0，说明业务上失败了（比如密码错误、没权限）
      if (body.code !== 0) {
        // 直接弹个红字提示给用户看
        ElMessage.error(body.message || `请求失败（${body.code}）`)
        // 并且让这次请求"失败"，这样页面里的 catch 能接住
        return Promise.reject(new Error(body.message || '请求失败'))
      }
      // code 是 0，说明成功，把外壳拆掉，只把 data 交给页面
      return body.data
    }

    // 情况二：没有 code 字段（比如登录接口直接返回 token 对象），原样透传
    return body
  },

  // 第二个函数处理"失败的响应"（404、401、网络断开等情况）
  (error) => {
    // 拿到 HTTP 状态码
    const status = error.response?.status

    if (status === 401) {
      // 401 表示没登录或令牌过期，把本地登录信息清掉
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      ElMessage.error('登录已过期，请重新登录')
      // 稍等一下再跳登录页，让提示能弹出来
      setTimeout(() => {
        location.href = '/login'
      }, 300)
    } else {
      // 其他错误：优先用后端给的 message，没有就用 axios 自己的错误信息
      ElMessage.error(error.response?.data?.message || error.message || '网络异常')
    }

    // 继续把错误抛给页面，页面里的 catch 会接住
    return Promise.reject(error)
  }
)

// 导出这个实例，其他文件都 import 它来发请求
export default request
