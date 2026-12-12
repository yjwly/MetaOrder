import { defineStore } from 'pinia'
import { logout as logoutApi } from '@/api/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    accessToken: '',
    refreshToken: '',
    userId: '',
    userName: '',
    realName: '',
    companyId: ''
  }),
  actions: {
    setToken(accessToken: string, refreshToken: string) {
      this.accessToken = accessToken
      this.refreshToken = refreshToken
    },
    setProfile(p: Partial<{ userId: string; userName: string; realName: string; companyId: string }>) {
      Object.assign(this, p)
    },
    async logout() {
      const token = this.refreshToken
      this.$reset()
      if (token) {
        try {
          await logoutApi(token)
        } catch {
          // 登出失败不影响本地清理
        }
      }
    }
  },
  persist: {
    key: 'metaorder-user',
    paths: ['accessToken', 'refreshToken', 'userId', 'userName', 'realName', 'companyId']
  }
})
