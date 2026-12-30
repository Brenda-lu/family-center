/** 家庭 service：创建家庭、邀请码加入、成员查询、邀请码重置。 */
import type { FamilyRow, FamilyMemberRow } from '../types/entities'
import type { ResultSetHeader } from 'mysql2'
import { exec, getConnection } from '../app/db'
import crypto from 'crypto'
import { HttpError, mysqlErrorCode } from '../utils/httpError'

/** 客户端视角的家庭信息（邀请码字段做了驼峰转换） */
export interface FamilyInfo extends FamilyRow {
  role: 'admin' | 'member'
}

const table = 'family'
const secondTable = 'family_member'
class FamilyService {
  // 通过邀请码查找家庭
  async findByInviteCode(code: string): Promise<FamilyRow | null> {
    const rows = await exec<FamilyRow[]>(`SELECT * FROM ${table} WHERE invite_code = ?`, [code])
    return rows[0] ?? null
  }

  // 凭邀请码加入家庭
  async joinByCode(familyId: number, userId: number) {
    try {
      return await exec<ResultSetHeader>(`INSERT INTO ${secondTable} (family_id, user_id, role) VALUES (?,?,?)`, [
        familyId,
        userId,
        'member'
      ])
    } catch (err) {
      if (mysqlErrorCode(err) === 'ER_DUP_ENTRY') {
        throw new HttpError(400, '你已加入家庭，无需重复加入')
      }
      throw err
    }
  }

  // 生成 6 位大写字母数字邀请码，查库撞码则重试
  async generateInviteCode(): Promise<string> {
    for (let i = 0; i < 5; i++) {
      const code = crypto
        .randomBytes(4)
        .toString('base64')
        .replace(/[^A-Z0-9]/gi, '')
        .toUpperCase()
        .padEnd(6, 'X')
        .slice(0, 6)
      const rows = await exec<{ id: number }[]>(`SELECT id FROM ${table} WHERE invite_code = ?`, [code])
      if (!rows.length) return code
    }
    throw new Error('邀请码生成失败，请重试')
  }

  // 创建家庭 + 写入创建者 admin 成员关系（同一事务）
  async createFamily(userId: number, name: string): Promise<FamilyInfo> {
    const code = await this.generateInviteCode()
    const conn = await getConnection()
    try {
      // 创建家庭
      const [result] = await conn.execute(`INSERT INTO ${table} (name, invite_code, user_id) VALUES (?,?,?)`, [
        name,
        code,
        userId
      ])
      const familyId = (result as ResultSetHeader).insertId

      // 写入创建者
      await conn.execute(`INSERT INTO ${secondTable} (family_id, user_id, role) VALUES (?,?,?)`, [
        familyId,
        userId,
        'admin'
      ])
      await conn.commit()

      return { id: familyId, name, invite_code: code, role: 'admin', user_id: userId }
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  }

  // 查询用户的家庭组信息
  async getFamilyInfoById(userId: number) {
    const rows = await exec<(FamilyMemberRow & FamilyRow & { member_count: number })[]>(
      `
  SELECT
    fm.family_id,
    fm.role,
    f.name,
    f.invite_code,
    f.createAt,
    (
      SELECT COUNT(*)
      FROM ${secondTable} fm2
      WHERE fm2.family_id = f.id
    ) AS member_count
  FROM ${secondTable} fm
  JOIN ${table} f ON f.id = fm.family_id
  WHERE fm.user_id = ?
  `,
      [userId]
    )
    return rows[0] ?? null
  }

  // /** 家庭信息 + 成员列表 */
  // async getInfo(familyId: number): Promise<{
  //   id: number
  //   name: string
  //   inviteCode: string
  //   createdAt: string | undefined
  //   members: { id: number; nickname: string; username: string; role: string; joinedAt: string | undefined }[]
  // } | null> {
  //   const families = await query<FamilyRow>('SELECT id, name, invite_code, created_at FROM family WHERE id = ?', [
  //     familyId
  //   ])
  //   if (!families.length) return null
  //   const members = await query<FamilyMemberRow & Pick<AccountRow, 'nickname' | 'username'>>(
  //     `SELECT m.user_id AS id, m.role, m.joined_at, a.nickname, a.username
  //      FROM ${secondTable} m JOIN users a ON a.id = m.user_id
  //      WHERE m.family_id = ? ORDER BY m.joined_at ASC`,
  //     [familyId]
  //   )
  //   const family = families[0]
  //   return {
  //     id: family.id,
  //     name: family.name,
  //     inviteCode: family.invite_code,
  //     createdAt: family.created_at,
  //     members: members.map((m) => ({
  //       id: m.id,
  //       nickname: m.nickname,
  //       username: m.username,
  //       role: m.role,
  //       joinedAt: m.joined_at
  //     }))
  //   }
  // }

  // /** 重置邀请码（仅家庭 admin） */
  // async resetInviteCode(familyId: number, role: string): Promise<string> {
  //   if (role !== 'admin') {
  //     throw new HttpError(403, '只有家庭管理员可以重置邀请码')
  //   }
  //   const code = await this.generateInviteCode()
  //   await query('UPDATE family SET invite_code = ? WHERE id = ?', [code, familyId])
  //   return code
  // }
}

export default new FamilyService()
