const TOKEN_KEY = 'metaorder_token'
const REFRESH_KEY = 'metaorder_refresh'
const PROFILE_KEY = 'metaorder_profile'

export const auth = {
  getToken: () => (uni.getStorageSync(TOKEN_KEY) as string) || '',
  getRefresh: () => (uni.getStorageSync(REFRESH_KEY) as string) || '',
  setTokens(accessToken: string, refreshToken: string) {
    uni.setStorageSync(TOKEN_KEY, accessToken)
    uni.setStorageSync(REFRESH_KEY, refreshToken)
  },
  clear() {
    uni.removeStorageSync(TOKEN_KEY)
    uni.removeStorageSync(REFRESH_KEY)
    uni.removeStorageSync(PROFILE_KEY)
  }
}
