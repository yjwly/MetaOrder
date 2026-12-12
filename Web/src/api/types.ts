/**
 * 与后端 SharedKernel 保持一致的契约层。
 * 注意：所有主键均按 string 处理，雪花 ID 超出 JS 安全整数范围。
 */

export interface ApiResult<T> {
  code: number
  message: string
  data: T
  success: boolean
  timestamp: number
}

/** 业务码：0 成功 1001 未登录 1002 无权限 1003 参数错误 1004 密码错误 1005 账号禁用 1006 刷新令牌过期 500 服务器错误 */
export const BizCode = {
  Ok: 0,
  Unauthorized: 1001,
  Forbidden: 1002,
  BadRequest: 1003,
  BadCredential: 1004,
  Disabled: 1005,
  RefreshExpired: 1006,
  ServerError: 500
} as const

export interface PagedQuery {
  pageIndex: number
  pageSize: number
  keyword?: string
}

export interface PagedResult<T> {
  items: T[]
  total: number
  pageIndex: number
  pageSize: number
  totalPages: number
  hasNext: boolean
}

export type DeviceType = 'web' | 'wpf' | 'mp'

export interface LoginDto {
  userName: string
  password: string
  deviceType: DeviceType
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

/** 注册主体类型：手机号 / 邮箱 */
export type AccountType = 'phone' | 'email'

export interface RegisterDto {
  account: string
  accountType: AccountType
  code: string
  password: string
  /** 企业/租户邀请码，可为空 */
  inviteCode?: string
}

export interface SendCodeDto {
  account: string
  accountType: AccountType
  /** register | reset */
  scene: 'register' | 'reset'
}

export interface SysMenu {
  id: string
  parentId: string
  tenantId: string
  name: string
  url?: string
  icon?: string
  sort: number
  children?: SysMenu[]
}

export interface SysButton {
  id: string
  menuId: string
  name: string
  code: string
}

export interface SysUser {
  id: string
  userName: string
  realName: string
  companyId: string
  mobile?: string
  email?: string
  deptId?: string
  avatar?: string
  status: number
  lastLoginTime?: string
  lastLoginIp?: string
}
