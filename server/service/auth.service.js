/** 认证 service：账号注册、登录校验、双令牌签发。 */
const db = require('../app/db')
const { encrypt, compare } = require('../utils/bcryptPass')
const { signToken } = require('../utils/jwt')

class AuthService {
  async findByUsername(username) {
    const [rows] = await db.execute('SELECT id, username, nickname, password FROM client_account WHERE username = ?', [username])
    return rows[0] || null
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT id, username, nickname FROM client_account WHERE id = ?', [id])
    return rows[0] || null
  }

  async createUser(username, nickname, passwordHash) {
    const [result] = await db.execute('INSERT INTO client_account (username, nickname, password) VALUES (?,?,?)', [
      username,
      nickname || username,
      passwordHash
    ])
    return result.insertId
  }

  verifyPassword(plain, hash) {
    return compare(plain, hash)
  }

  /** 签发双令牌：访问令牌 2h，刷新令牌 7d（payload 带 type 区分） */
  issueTokens(user) {
    return {
      token: signToken({ userId: user.id, username: user.username }, 60 * 60 * 2),
      refreshToken: signToken({ userId: user.id, type: 'refresh' }, 60 * 60 * 24 * 7)
    }
  }
}

module.exports = new AuthService()
