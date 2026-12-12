export interface LoginDto {
  userName: string
  password: string
  deviceType: 'mp'
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface PagedResult<T> {
  items: T[]
  total: number
  pageIndex: number
  pageSize: number
  totalPages: number
  hasNext: boolean
}

export interface SysMenu {
  id: string
  parentId: string
  name: string
  url?: string
  icon?: string
  sort: number
}

export interface DictItem {
  id: string
  dictTypeId: string
  label: string
  value: string
  sort: number
}
