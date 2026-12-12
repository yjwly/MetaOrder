import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { BizCode } from '@/api/types'
import { refreshAccessToken } from './refresh'

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  timeout: 20000
})

instance.interceptors.request.use((config) => {
  const { accessToken } = useUserStore()
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

instance.interceptors.response.use(
  async (res: AxiosResponse) => {
    const body = res.data
    // 兼容：/auth/login、/auth/refresh 返回裸对象，没有 code 字段
    if (!body || typeof body.code === 'undefined') return body

    if (body.code === BizCode.Ok) return body.data

    if (body.code === BizCode.Unauthorized) {
      const token = await refreshAccessToken()
      const config = res.config as AxiosRequestConfig
      config.headers = { ...config.headers, Authorization: `Bearer ${token}` }
      return instance.request(config)
    }

    if (!(res.config as ReqConfig).silent) ElMessage.error(body.message || '请求失败')
    return Promise.reject(body)
  },
  (error) => {
    const status: number | undefined = error?.response?.status
    const msg = !status
      ? '网络连接失败，请检查网络'
      : status >= 500
        ? `服务异常 ${status}，请确认后端服务已启动`
        : `请求失败 ${status}`
    if (!error?.config?.silent) ElMessage.error(msg)
    return Promise.reject(error)
  }
)

/**
 * 因为响应拦截器已经把 AxiosResponse 拆成了 ApiResult.data，
 * 这里用一层 façade 把类型校正过来，业务代码拿到的就是业务数据本身。
 * silent: true 表示失败时不弹全局提示，由调用方自己处理。
 */
type ReqConfig = AxiosRequestConfig & { silent?: boolean }

interface Http {
  get<T>(url: string, config?: ReqConfig): Promise<T>
  post<T>(url: string, data?: unknown, config?: ReqConfig): Promise<T>
  put<T>(url: string, data?: unknown, config?: ReqConfig): Promise<T>
  delete<T>(url: string, config?: ReqConfig): Promise<T>
}

const http = instance as unknown as Http

export default http
