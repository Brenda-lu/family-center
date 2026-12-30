/** 注册/登录成功后返回的用户信息 */
export interface IUserInfo {
  id: number
  username: string
  token: string
}

/** 客户端视角的家庭信息 */
export interface IFamilyInfo {
  family_id: number
  name: string
  invite_code: string
  member_count: number
  role: 'admin' | 'member'
  createAt: string
}
