// ================================================================
// system.ts —— 系统管理相关接口（用户管理、角色管理）
// 接口地址是照着后端 Controller 上的路由原样抄的，改后端路由要同步改这里
// ================================================================

import request from './request'
import type { PagedQuery, PagedResult } from './request'

// ---------------- 数据结构定义 ----------------

/**
 * 用户（对应后端 SystemService.Infra.Entities.SysUser）
 * 后端数据库列名是下划线（user_name），但接口返回的是小驼峰（userName）
 */
export interface SysUser {
  id: string // 雪花 ID。后端是 long 类型，超出 JS 精度，所以当字符串用
  userName: string // 登录账号
  realName: string // 真实姓名
  companyId: string // 所属公司 ID（集团账套用）
  mobile?: string // 手机号，可能没有所以加 ?
  email?: string // 邮箱，可能没有
  deptId?: string // 部门 ID
  avatar?: string // 头像地址
  status: number // 0 = 禁用，1 = 启用
  lastLoginTime?: string // 最后登录时间
  lastLoginIp?: string // 最后登录 IP
}

/**
 * 用户查询参数（对应后端 UserQueryDto，它继承 PagedQuery）
 * extends PagedQuery 表示它自带 pageIndex / pageSize / keyword 三个字段
 */
export interface UserQuery extends PagedQuery {
  userName?: string // 按用户名搜
  status?: number // 按状态筛
}

/**
 * 角色（对应后端 SystemService.Infra.Entities.SysRole）
 */
export interface SysRole {
  id: string // 角色 ID（雪花 ID，当字符串用）
  code: string // 角色编码，如 admin、sale
  name: string // 角色名称
  dataScope: number // 数据范围，1 全部 2 本公司及子 3 本公司 4 本部门 5 自定义
  remark?: string // 备注
}

/**
 * 角色查询参数（对应后端 RoleQueryDto）
 */
export interface RoleQuery extends PagedQuery {
  name?: string // 按角色名称搜
}

/**
 * 新增 / 修改用户要传的字段（对应后端 UserCreateDto）
 * 注意：修改时后端只更新 realName/mobile/email/status，不改密码
 */
export interface UserSaveParams {
  userName: string
  realName: string
  password?: string // 新增时才需要填
  mobile?: string
  email?: string
  status: number
}

/**
 * 新增 / 修改角色要传的字段（对应后端 RoleCreateDto）
 */
export interface RoleSaveParams {
  code: string
  name: string
  dataScope: number
  remark?: string
}

// ================================================================
// 用户管理接口
// 后端路由：api/system/User/[action]，所以地址是 /system/User/方法名
// ================================================================

/**
 * 用户分页列表
 * GET /api/system/User/GetList?pageIndex=1&pageSize=10&keyword=xxx
 * params 里的对象会被 axios 自动拼成网址后面的查询参数
 */
export function getUserList(params: UserQuery) {
  // 返回类型 PagedResult<SysUser>：拦截器剥完壳后，拿到的就是这个分页对象
  return request.get<any, PagedResult<SysUser>>('/system/User/GetList', { params })
}

/**
 * 查一个用户详情
 * GET /api/system/User/GetById/{id}
 */
export function getUserById(id: string) {
  return request.get<any, SysUser>(`/system/User/GetById/${id}`)
}

/**
 * 新增用户
 * POST /api/system/User/Add
 * 返回新建用户的 ID
 */
export function addUser(data: UserSaveParams) {
  return request.post<any, number>('/system/User/Add', data)
}

/**
 * 修改用户
 * PUT /api/system/User/Update/{id}
 */
export function updateUser(id: string, data: UserSaveParams) {
  // 返回类型 void：成功时后端只返回 code=0，没有数据
  return request.put<any, void>(`/system/User/Update/${id}`, data)
}

/**
 * 删除用户
 * DELETE /api/system/User/Delete/{id}
 */
export function deleteUser(id: string) {
  return request.delete<any, void>(`/system/User/Delete/${id}`)
}

// ================================================================
// 角色管理接口
// 后端路由：api/system/[controller]/[action]，控制器叫 RoleController，
// 所以 [controller] 会变成 Role，地址是 /system/Role/方法名
// ================================================================

/**
 * 角色分页列表
 * GET /api/system/Role/GetList
 */
export function getRoleList(params: RoleQuery) {
  return request.get<any, PagedResult<SysRole>>('/system/Role/GetList', { params })
}

/**
 * 查一个角色详情
 * GET /api/system/Role/GetById/{id}
 */
export function getRoleById(id: string) {
  return request.get<any, SysRole>(`/system/Role/GetById/${id}`)
}

/**
 * 新增角色
 * POST /api/system/Role/Add
 */
export function addRole(data: RoleSaveParams) {
  return request.post<any, number>('/system/Role/Add', data)
}

/**
 * 修改角色
 * PUT /api/system/Role/Update/{id}
 */
export function updateRole(id: string, data: RoleSaveParams) {
  return request.put<any, void>(`/system/Role/Update/${id}`, data)
}

/**
 * 删除角色
 * DELETE /api/system/Role/Delete/{id}
 */
export function deleteRole(id: string) {
  return request.delete<any, void>(`/system/Role/Delete/${id}`)
}
