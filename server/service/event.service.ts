/** 家庭日历事件 service：按月查询、新建、删除。 */
import { query, insert, run } from '../app/db'
import { HttpError } from '../utils/httpError'
import { EVENT_TYPES, type EventType } from './event.types'
import type { CalendarEventRow } from '../types/entities'

export interface EventRow {
  id: number
  title: string
  date: string
  time?: string
  assignee?: string
  assigneeId?: number
  type: EventType
  creator?: string
}

/** SELECT 结果行（assignee/creator 为 LEFT JOIN 出的昵称） */
interface EventQueryRow {
  id: number
  title: string
  event_date: string
  time_str: string | null
  type: EventType
  assignee_id: number | null
  assignee_name: string | null
  creator_name: string | null
  creator_id: number
}

class EventService {
  /** GET /month?year=&month=：该月全部事件（含指派人与创建人昵称）。 */
  async month(familyId: number, year: number, month: number): Promise<EventRow[]> {
    const firstDay = `${year}-${String(month).padStart(2, '0')}-01`
    const nextMonth = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`
    const rows = await query<EventQueryRow>(
      `SELECT e.id, e.title, e.event_date, e.time_str, e.type, e.assignee_id,
              assignee.nickname AS assignee_name, creator.nickname AS creator_name
       FROM calendar_event e
       LEFT JOIN users assignee ON assignee.id = e.assignee_id
       JOIN users creator ON creator.id = e.creator_id
       WHERE e.family_id = ? AND e.event_date >= ? AND e.event_date < ?
       ORDER BY e.event_date ASC, e.id ASC`,
      [familyId, firstDay, nextMonth]
    )
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      date: r.event_date.slice(0, 10),
      time: r.time_str ?? undefined,
      assignee: r.assignee_name ?? undefined,
      assigneeId: r.assignee_id ?? undefined,
      type: r.type,
      creator: r.creator_name ?? undefined
    }))
  }

  /** 新建事件。type 必须在枚举内；指派人必须是本家庭成员。 */
  async create(
    familyId: number,
    userId: number,
    {
      title,
      date,
      time,
      assigneeId,
      type
    }: { title: string; date: string; time?: string; assigneeId?: number | null; type: EventType }
  ): Promise<{ id: number }> {
    if (!title || !title.trim()) {
      throw new HttpError(400, '请填写事项内容')
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new HttpError(400, '日期格式应为 YYYY-MM-DD')
    }
    if (!EVENT_TYPES.includes(type)) {
      throw new HttpError(400, '事件类型不合法')
    }
    if (assigneeId) {
      const rows = await query<{ id: number }>('SELECT id FROM family_member WHERE family_id = ? AND user_id = ?', [
        familyId,
        assigneeId
      ])
      if (!rows.length) {
        throw new HttpError(400, '指派对象不在本家庭')
      }
    }
    const id = await insert(
      'INSERT INTO calendar_event (family_id, creator_id, title, event_date, time_str, assignee_id, type) VALUES (?,?,?,?,?,?,?)',
      [familyId, userId, title.trim(), date, time || null, assigneeId ?? null, type]
    )
    return { id }
  }

  /** 删除事件：创建者或家庭管理员可删。 */
  async remove(familyId: number, id: number, userId: number, role: string): Promise<boolean> {
    const rows = await query<Pick<CalendarEventRow, 'creator_id'>>(
      'SELECT creator_id FROM calendar_event WHERE id = ? AND family_id = ?',
      [id, familyId]
    )
    if (!rows.length) {
      throw new HttpError(404, '事件不存在')
    }
    if (rows[0].creator_id !== userId && role !== 'admin') {
      throw new HttpError(403, '只有创建者或管理员可以删除')
    }
    await run('DELETE FROM calendar_event WHERE id = ?', [id])
    return true
  }
}

export default new EventService()
