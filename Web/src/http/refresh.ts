import axios from 'axios'
import { useUserStore } from '@/store/user'
import type { TokenPair } from '@/api/types'

/** 单飞：并发请求共用同一次刷新，避免旧 refreshToken 被重复消费 */
let pending: Promise<string> | null = null

export function refreshAccessToken(): Promise<string> {
  if (pending) return pending

  const user = useUserStore()
  pending = axios
    .post<TokenPair>(`${import.meta.env.VITE_API_BASE}/auth/refresh?deviceType=web`, {
      refreshToken: user.refreshToken
    })
    .then((res) => {
      // 后端每次刷新都会轮换 refreshToken，必须两个都存
      user.setToken(res.data.accessToken, res.data.refreshToken)
      return res.data.accessToken
    })
    .catch((err) => {
      user.logout()
      throw err
    })
    .finally(() => {
      pending = null
    })

  return pending
}
