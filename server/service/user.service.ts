/** 用户 service 层: 承载业务逻辑与数据库访问，供 controller 调用，形成 controller → service → db 的分层。
 * 注意：这是学习用练习模块（users 表），正式业务在 auth.service.ts。
 */
import { exec } from '../app/db'

/** users 表行（练习用表） */
export interface UserRow {
  id: number
  username: string
  password: string
}

class UserService {
  name = 'users'

  async findByName(username: string): Promise<UserRow | null> {
    const rows = await exec<UserRow[]>(`SELECT * FROM ${this.name} WHERE username = ?`, [username])
    return rows[0] ?? null
  }

  async findById(id: number): Promise<UserRow | null> {
    const rows = await exec<UserRow[]>(`SELECT * FROM ${this.name} WHERE id = ?`, [id])
    return rows[0] ?? null
  }
}

export default new UserService()
