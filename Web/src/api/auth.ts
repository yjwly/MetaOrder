import http from '@/http/request'
import type { LoginDto, RegisterDto, SendCodeDto, TokenPair } from './types'

/** 登录：deviceType 固定 web */
export function login(dto: LoginDto) {
  return http.post<TokenPair>('/auth/login', dto)
}

/** 登出：需要 body 传 refreshToken，且请求需带有效 accessToken */
export function logout(refreshToken: string) {
  return http.post<void>('/auth/logout?deviceType=web', { refreshToken })
}

/**
 * 注册（手机号 / 邮箱）。
 * 后端待提供 POST /api/auth/register，入参 RegisterDto，返回 ApiResult<null>。
 * 传 silent 是为了让页面自己给出更明确的“接口未实现”提示。
 */
export function register(dto: RegisterDto) {
  return http.post<void>('/auth/register', dto, { silent: true })
}

/** 发送短信 / 邮箱验证码，后端待提供 POST /api/auth/code */
export function sendCode(dto: SendCodeDto) {
  return http.post<void>('/auth/code', dto, { silent: true })
}