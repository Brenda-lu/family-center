/** 采购清单 service：增删改查 + version 乐观锁。
 * 并发约定（对齐需求文档 3.2）：客户端修改时必须带上读到的 version，
 * 服务端 WHERE version = ? 原子更新，未命中说明数据已被他人改过 → 409 冲突。
 */
import { query, insert, run } from '../app/db'
import { HttpError } from '../utils/httpError'
import type { ShoppingItemRow } from '../types/entities'

export interface ShoppingListRow {
  id: number
  name: string
  groupName: string
  from: string
  dishId: number | null
  owner: string
  done: boolean
  version: number
  createdAt: string | undefined
}

class ShoppingService {
  /** GET /：清单条目（含创建人昵称） */
  async list(familyId: number): Promise<ShoppingListRow[]> {
    const rows = await query<ShoppingItemRow & { owner: string }>(
      `SELECT s.id, s.name, s.group_name, s.from_text, s.done, s.version, s.dish_id, s.created_at,
              a.nickname AS owner, a.id AS owner_id
       FROM shopping_item s JOIN users a ON a.id = s.owner_id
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

  async create(
    familyId: number,
    userId: number,
    { name, groupName, from, dishId }: { name: string; groupName?: string; from?: string; dishId?: number }
  ): Promise<{ id: number; name: string; version: number }> {
    const id = await insert(
      'INSERT INTO shopping_item (family_id, name, group_name, from_text, dish_id, owner_id) VALUES (?,?,?,?,?,?)',
      [familyId, name, groupName || '其他', from || '手动添加', dishId ?? null, userId]
    )
    return { id, name, version: 1 }
  }

  /** 按菜谱缺失食材一键加清单：missing 食材各插入一条，来源标「来自：菜名」。
   * 同名未完成条目已存在则跳过，避免重复加。返回新增条数。 */
  async createFromDish(
    familyId: number,
    userId: number,
    dish: { id: number; name: string; missingIngredients: { name: string; amount?: string }[] }
  ): Promise<number> {
    let inserted = 0
    for (const ing of dish.missingIngredients) {
      const dup = await query<{ id: number }>(
        'SELECT id FROM shopping_item WHERE family_id = ? AND name = ? AND done = 0',
        [familyId, `${ing.name} ${ing.amount}`]
      )
      if (dup.length) continue
      await insert(
        'INSERT INTO shopping_item (family_id, name, group_name, from_text, dish_id, owner_id) VALUES (?,?,?,?,?,?)',
        [familyId, `${ing.name} ${ing.amount}`, '来自菜谱', `来自：${dish.name}`, dish.id, userId]
      )
      inserted++
    }
    return inserted
  }

  /** PUT /:id：乐观锁更新。version 不匹配 → 409 */
  async update(
    familyId: number,
    id: number,
    { name, groupName, done, version }: { name?: string; groupName?: string; done?: boolean; version?: number }
  ): Promise<{ version: number }> {
    const rows = await query<Pick<ShoppingItemRow, 'id' | 'version'>>(
      'SELECT id, version FROM shopping_item WHERE id = ? AND family_id = ?',
      [id, familyId]
    )
    if (!rows.length) {
      throw new HttpError(404, '清单条目不存在')
    }
    if (version === undefined || Number(version) !== rows[0].version) {
      throw new HttpError(409, '清单已被家人修改，请刷新后重试', { currentVersion: rows[0].version })
    }
    const sets = ['version = version + 1']
    const params: unknown[] = []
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
    const affected = await run(`UPDATE shopping_item SET ${sets.join(', ')} WHERE id = ? AND family_id = ?`, params)
    if (!affected) {
      throw new HttpError(409, '清单已被家人修改，请刷新后重试')
    }
    return { version: rows[0].version + 1 }
  }

  async remove(familyId: number, id: number): Promise<boolean> {
    const affected = await run('DELETE FROM shopping_item WHERE id = ? AND family_id = ?', [id, familyId])
    if (!affected) {
      throw new HttpError(404, '清单条目不存在')
    }
    return true
  }
}

export default new ShoppingService()
