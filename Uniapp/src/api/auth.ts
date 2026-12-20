import { http } from '@/utils/request'
import type { LoginDto, TokenPair } from './types'

export const login = (dto: LoginDto) => http.post<TokenPair>('/auth/login', dto)

export const logout = (refreshToken: string) =>
  http.post<void>('/auth/logout?deviceType=mp', { refreshToken })
