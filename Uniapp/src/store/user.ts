import { defineStore } from 'pinia'
import { auth } from '@/utils/auth'

export const useUserStore = defineStore('user', {
  state: () => ({
    accessToken: '',
    userName: '',
    realName: '',
    companyId: ''
  }),
  actions: {
    restore() {
      this.accessToken = auth.getToken()
    },
    setTokens(accessToken: string, refreshToken: string) {
      this.accessToken = accessToken
      auth.setTokens(accessToken, refreshToken)
    },
    clear() {
      this.accessToken = ''
      auth.clear()
    }
  }
})
