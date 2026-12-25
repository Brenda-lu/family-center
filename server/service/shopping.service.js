/** 采购清单 service：增删改查 + version 乐观锁。
 * 并发约定（对齐需求文档 3.2）：客户端修改时必须带上读到的 version，
 * 服务端 WHERE version = ? 原子更新，未命中说明数据已被他人改过 → 409 冲突。
 */
const db = require('../app/db')

class ShoppingService {
  /** GET /：清单条目（含创建人昵称） */
  async list(familyId) {
    const [rows] = await db.execute(
      `SELECT s.id, s.name, s.group_name, s.from_text, s.done, s.version, s.dish_id, s.created_at,
              a.nickname AS owner, a.id AS owner_id
       FROM shopping_item s JOIN client_account a ON a.id = s.owner_id
       WHERE s.family_id = ? ORDER BY s.done ASC, s.created_at DESC`,
      [familyId]
    )
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      groupName: r.group_name,
      from: r.from_text,
      dishId: r.dish_id,
      owner: r.owner,
      done: !!r.done,
      version: r.version,
      createdAt: r.created_at
    }))
  }

  async create(familyId, userId, { name, groupName, from, dishId }) {
    const [result] = await db.execute(
      'INSERT INTO shopping_item (family_id, name, group_name, from_text, dish_id, owner_id) VALUES (?,?,?,?,?,?)',
      [familyId, name, groupName || '其他', from || '手动添加', dishId || null, userId]
    )
    return { id: result.insertId, name, version: 1 }
  }

  /** 按菜谱缺失食材一键加清单：missing 食材各插入一条，来源标「来自：菜名」。
   * 同名未完成条目已存在则跳过，避免重复加。返回新增条数。 */
  async createFromDish(familyId, userId, dish) {
    let inserted = 0
    for (const ing of dish.missingIngredients) {
      const [dup] = await db.execute(
        'SELECT id FROM shopping_item WHERE family_id = ? AND name = ? AND done = 0',
        [familyId, `${ing.name} ${ing.amount}`]
      )
      if (dup.length) continue
      await db.execute(
        'INSERT INTO shopping_item (family_id, name, group_name, from_text, dish_id, owner_id) VALUES (?,?,?,?,?,?)',
        [familyId, `${ing.name} ${ing.amount}`, '来自菜谱', `来自：${dish.name}`, dish.id, userId]
      )
      inserted++
    }
    return inserted
  }

  /** PUT /:id：乐观锁更新。version 不匹配 → 409 */
  async update(familyId, id, { name, groupName, done, version }) {
    const [rows] = await db.execute('SELECT id, version FROM shopping_item WHERE id = ? AND family_id = ?', [id, familyId])
    if (!rows.length) {
      const err = new Error('清单条目不存在')
      err.code = 404
      throw err
    }
    if (version === undefined || Number(version) !== rows[0].version) {
      const err = new Error('清单已被家人修改，请刷新后重试')
      err.code = 409
      err.data = { currentVersion: rows[0].version }
      throw err
    }
    const sets = ['version = version + 1']
    const params = []
    if (name !== undefined) {
      sets.push('name = ?')
      params.push(name)
    }
    if (groupName !== undefined) {
      sets.push('group_name = ?')
      params.push(groupName)
    }
    if (done !== undefined) {
      sets.push('done = ?')
      params.push(done ? 1 : 0)
      sets.push('done_at = ?')
      params.push(done ? new Date() : null)
    }
    params.push(id, familyId)
    const [result] = await db.execute(
      `UPDATE shopping_item SET ${sets.join(', ')} WHERE id = ? AND family_id = ?`,
      params
    )
    if (!result.affectedRows) {
      const err = new Error('清单已被家人修改，请刷新后重试')
      err.code = 409
      throw err
    }
    return { version: rows[0].version + 1 }
  }

  async remove(familyId, id) {
    const [result] = await db.execute('DELETE FROM shopping_item WHERE id = ? AND family_id = ?', [id, familyId])
    if (!result.affectedRows) {
      const err = new Error('清单条目不存在')
      err.code = 404
      throw err
    }
    return true
  }
}

module.exports = new ShoppingService()
