// ================================================================
// auth.ts —— 认证相关的接口（登录、刷新令牌、退出登录）
// 每个函数就是一个后端接口的封装，页面里直接调用即可
// ================================================================

import request from './request'

/**
 * 设备类型
 * 后端按设备类型分别存刷新令牌，所以三种端互不影响：
 *   web = 网页端   wpf = 桌面客户端   mp = 小程序
 */
export type DeviceType = 'web' | 'wpf' | 'mp'

/**
 * 登录要传的参数（对应后端 AuthService.Infra.Dtos.LoginDto）
 * 后端字段首字母大写 UserName/Password/DeviceType，
 * 但 JSON 序列化后是小驼峰，所以这里写小驼峰
 */
export interface LoginParams {
  userName: string // 登录账号
  password: string // 登录密码
  deviceType: DeviceType // 从哪个客户端登录
}

/**
 * 登录成功返回的两个令牌
 * 注意：后端登录接口没套 ApiResult 外壳，是直接返回这个对象
 */
export interface TokenPair {
  accessToken: string // 短期令牌，2 小时有效，调接口时带上它
  refreshToken: string // 长期令牌，7 天有效，快过期时用它换新的
}

/**
 * 登录
 * POST /api/auth/login
 *
 * request.post 的两个泛型是 <返回类型, 实际拿到的类型>：
 * 因为响应拦截器已经把数据拆出来了，所以第二个泛型写 TokenPair
 */
export function login(data: LoginParams) {
  return request.post<any, TokenPair>('/auth/login', data)
}

/**
 * 用刷新令牌换一对新令牌
 * POST /api/auth/refresh?deviceType=web
 * 参数：deviceType 拼在网址后面，refreshToken 放在请求体里
 */
export function refreshAccessToken(deviceType: DeviceType, refreshToken: string) {
  return request.post<any, TokenPair>(`/auth/refresh?deviceType=${deviceType}`, { refreshToken })
}

/**
 * 退出登录
 * POST /api/auth/logout?deviceType=web
 * 后端会把 Redis 里存的那个刷新令牌删掉
 */
export function logout(deviceType: DeviceType, refreshToken: string) {
  return request.post<any, void>(`/auth/logout?deviceType=${deviceType}`, { refreshToken })
}
