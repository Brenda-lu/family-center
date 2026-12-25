/** 冰箱食材池 service（家庭维度）。 */
const db = require('../app/db')

class FridgeService {
  /** 按分组返回食材：[{ groupName, items: [{id, name}] }] */
  async list(familyId) {
    const [rows] = await db.execute(
      'SELECT id, group_name, name FROM fridge_tag WHERE family_id = ? ORDER BY group_name, id',
      [familyId]
    )
    const grouped = new Map()
    for (const row of rows) {
      if (!grouped.has(row.group_name)) grouped.set(row.group_name, [])
      grouped.get(row.group_name).push({ id: row.id, name: row.name })
    }
    return [...grouped.entries()].map(([groupName, items]) => ({ groupName, items }))
  }

  async add(familyId, { groupName, name }) {
    try {
      const [result] = await db.execute('INSERT INTO fridge_tag (family_id, group_name, name) VALUES (?,?,?)', [
        familyId,
        groupName || '其他',
        name
      ])
      return { id: result.insertId, groupName: groupName || '其他', name }
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        const e = new Error('冰箱里已有这个食材')
        e.code = 400
        throw e
      }
      throw err
    }
  }

  async remove(familyId, id) {
    const [result] = await db.execute('DELETE FROM fridge_tag WHERE id = ? AND family_id = ?', [id, familyId])
    if (!result.affectedRows) {
      const err = new Error('食材不存在')
      err.code = 404
      throw err
    }
    return true
  }
}

module.exports = new FridgeService()
