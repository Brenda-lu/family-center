import type { UsersRow } from '../types/entities'
import type { ResultSetHeader } from 'mysql2'
import { exec } from '../app/db'

const table = 'users'
class AuthService {
  // 创建用户
  async createUser(username: string, password: string) {
    return await exec<ResultSetHeader>(`INSERT INTO ${table} (username, password) VALUES (?,?)`, [username, password])
  }
  // 通过username查询
  async findByUsername(username: string) {
    const rows = await exec<UsersRow[]>(`SELECT * FROM ${table} WHERE username = ?`, [username])
    return rows[0] ?? null
  }
  // 通过id查询
  async findById(id: number) {
    const rows = await exec<UsersRow[]>(`SELECT * FROM ${table} WHERE id = ?`, [id])
    return rows[0] ?? null
  }
}

module.exports = new AuthService()
