import { auth } from './auth'

const BASE = import.meta.env.VITE_API_BASE || 'https://你的域名/api'

interface BizBody<T> {
  code: number
  message: string
  data: T
}

let refreshing: Promise<string> | null = null

/** 刷新单飞：并发请求共用同一次刷新，轮换后必须保存新 refreshToken */
function refresh(): Promise<string> {
  if (refreshing) return refreshing

  refreshing = new Promise<string>((resolve, reject) => {
    uni.request({
      url: `${BASE}/auth/refresh?deviceType=mp`,
      method: 'POST',
      data: { refreshToken: auth.getRefresh() },
      success: (res) => {
        const body = res.data as any
        if (body?.accessToken) {
          auth.setTokens(body.accessToken, body.refreshToken)
          resolve(body.accessToken)
        } else {
          auth.clear()
          reject(new Error('refresh failed'))
        }
      },
      fail: reject
    })
  }).finally(() => {
    refreshing = null
  }) as Promise<string>

  return refreshing
}

export function request<T>(options: UniApp.RequestOptions & { auth?: boolean }): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const needAuth = options.auth !== false
    const token = auth.getToken()
    if (needAuth && !token) {
      uni.reLaunch({ url: '/pages/login/index' })
      return reject(new Error('no token'))
    }

    uni.request({
      ...options,
      url: BASE + options.url,
      header: {
        'Content-Type': 'application/json',
        ...(needAuth ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header
      },
      success: async (res) => {
        const body = res.data as BizBody<T> | T

        // 兼容登录等返回裸对象的接口
        if (!body || typeof (body as BizBody<T>).code === 'undefined') {
          return resolve(body as T)
        }

        const biz = body as BizBody<T>
        if (biz.code === 0) return resolve(biz.data)

        if (biz.code === 1001) {
          try {
            await refresh()
            return resolve(await request<T>({ ...options, auth: false }))
          } catch {
            auth.clear()
            uni.reLaunch({ url: '/pages/login/index' })
            return reject(biz)
          }
        }

        uni.showToast({ title: biz.message || '请求失败', icon: 'none' })
        reject(biz)
      },
      fail: (err) => {
        uni.showToast({ title: '网络异常，请稍后重试', icon: 'none' })
        reject(err)
      }
    })
  })
}

export const http = {
  get: <T>(url: string, data?: Record<string, unknown>) => request<T>({ url, method: 'GET', data }),
  post: <T>(url: string, data?: Record<string, unknown>) => request<T>({ url, method: 'POST', data })
}
