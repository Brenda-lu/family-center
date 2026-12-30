/** 冰箱食材池 service（家庭维度）。 */
import { query, insert, run } from '../app/db'
import { HttpError, mysqlErrorCode } from '../utils/httpError'
import type { FridgeTagRow } from '../types/entities'

export interface FridgeGroup {
	groupName: string
	items: { id: number; name: string }[]
}

class FridgeService {
	/** 按分组返回食材：[{ groupName, items: [{id, name}] }] */
	async list(familyId: number): Promise<FridgeGroup[]> {
		const rows = await query<FridgeTagRow>(
			'SELECT id, group_name, name FROM fridge_tag WHERE family_id = ? ORDER BY group_name, id',
			[familyId]
		)
		const grouped = new Map<string, { id: number; name: string }[]>()
		for (const row of rows) {
			const items = grouped.get(row.group_name) ?? []
			items.push({ id: row.id, name: row.name })
			grouped.set(row.group_name, items)
		}
		return [...grouped.entries()].map(([groupName, items]) => ({ groupName, items }))
	}

	async add(familyId: number, { groupName, name }: { groupName?: string; name: string }): Promise<{ id: number; groupName: string; name: string }> {
		const group = groupName || '其他'
		try {
			const id = await insert('INSERT INTO fridge_tag (family_id, group_name, name) VALUES (?,?,?)', [familyId, group, name])
			return { id, groupName: group, name }
		} catch (err) {
			if (mysqlErrorCode(err) === 'ER_DUP_ENTRY') {
				throw new HttpError(400, '冰箱里已有这个食材')
			}
			throw err
		}
	}

	async remove(familyId: number, id: number): Promise<boolean> {
		const affected = await run('DELETE FROM fridge_tag WHERE id = ? AND family_id = ?', [id, familyId])
		if (!affected) {
			throw new HttpError(404, '食材不存在')
		}
		return true
	}
}

export default new FridgeService()
