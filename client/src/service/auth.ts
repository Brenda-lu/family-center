import { myRequest } from '.'
import type { IAccount } from '@/types'

const prefix = '/api/client/auth'
// 登录
export const api_login = (data: IAccount) => myRequest.post({ url: `${prefix}/login`, data })
// 注册
export const api_register = (data: IAccount) => myRequest.post({ url: `${prefix}/register`, data })
// 根据id获取用户信息
export const api_getFamilyById = (params: { id: string | number }) =>
  myRequest.get({ url: `${prefix}/getFamilyById`, params })

// // 根据角色id获取菜单列表
// export const api_getUserMenusByRoleId = (id: number) => myRequest.get({ url: `/role/${id}/menu` })
