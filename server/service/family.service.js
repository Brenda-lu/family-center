/** 家庭 service：创建家庭、邀请码加入、成员查询、邀请码重置。 */
const crypto = require('crypto')
const db = require('../app/db')

class FamilyService {
  /** 生成 6 位大写字母数字邀请码，查库撞码则重试 */
  async generateInviteCode() {
    for (let i = 0; i < 5; i++) {
      const code = crypto.randomBytes(4).toString('base64').replace(/[^A-Z0-9]/gi, '').toUpperCase().padEnd(6, 'X').slice(0, 6)
      const [rows] = await db.execute('SELECT id FROM family WHERE invite_code = ?', [code])
      if (!rows.length) return code
    }
    throw new Error('邀请码生成失败，请重试')
  }

  async findByInviteCode(code) {
    const [rows] = await db.execute('SELECT id, name, invite_code, created_by FROM family WHERE invite_code = ?', [code])
    return rows[0] || null
  }

  /** 创建家庭 + 写入创建者 admin 成员关系（同一事务） */
  async createFamily(userId, name) {
    const code = await this.generateInviteCode()
    const conn = await db.getConnection()
    try {
      await conn.beginTransaction()
      const [result] = await conn.execute('INSERT INTO family (name, invite_code, created_by) VALUES (?,?,?)', [
        name,
        code,
        userId
      ])
      await conn.execute('INSERT INTO family_member (family_id, user_id, role) VALUES (?,?,?)', [
        result.insertId,
        userId,
        'admin'
      ])
      await conn.commit()
      return { id: result.insertId, name, inviteCode: code, role: 'admin' }
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  }

  /** 凭邀请码加入家庭。用户已有家庭（uk_user 冲突）或邀请码无效时报业务错 */
  async joinByCode(userId, code) {
    const family = await this.findByInviteCode(code)
    if (!family) {
      const err = new Error('邀请码无效')
      err.code = 400
      throw err
    }
    try {
      await db.execute('INSERT INTO family_member (family_id, user_id, role) VALUES (?,?,?)', [family.id, userId, 'member'])
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const e = new Error('你已加入家庭，无需重复加入')
        e.code = 400
        throw e
      }
      throw err
    }
    return { id: family.id, name: family.name, inviteCode: family.invite_code, role: 'member' }
  }

  /** 查询用户当前的家庭成员关系（含家庭名与邀请码） */
  async getMembership(userId) {
    const [rows] = await db.execute(
      `SELECT m.family_id, m.role, f.name, f.invite_code
       FROM family_member m JOIN family f ON f.id = m.family_id
       WHERE m.user_id = ?`,
      [userId]
    )
    if (!rows.length) return null
    const m = rows[0]
    return { id: m.family_id, name: m.name, inviteCode: m.invite_code, role: m.role }
  }

  /** 家庭信息 + 成员列表 */
  async getInfo(familyId) {
    const [families] = await db.execute('SELECT id, name, invite_code, created_at FROM family WHERE id = ?', [familyId])
    if (!families.length) return null
    const [members] = await db.execute(
      `SELECT m.user_id AS id, m.role, m.joined_at, a.nickname, a.username
       FROM family_member m JOIN client_account a ON a.id = m.user_id
       WHERE m.family_id = ? ORDER BY m.joined_at ASC`,
      [familyId]
    )
    const family = families[0]
    return {
      id: family.id,
      name: family.name,
      inviteCode: family.invite_code,
      createdAt: family.created_at,
      members: members.map((m) => ({ id: m.id, nickname: m.nickname, username: m.username, role: m.role, joinedAt: m.joined_at }))
    }
  }

  /** 重置邀请码（仅家庭 admin） */
  async resetInviteCode(familyId, role) {
    if (role !== 'admin') {
      const err = new Error('只有家庭管理员可以重置邀请码')
      err.code = 403
      throw err
    }
    const code = await this.generateInviteCode()
    await db.execute('UPDATE family SET invite_code = ? WHERE id = ?', [code, familyId])
    return code
  }
}

module.exports = new FamilyService()
