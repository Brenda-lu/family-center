/** 首页聚合 service：一屏看全家 —— 待取快递、清单进度、今明事件、冰箱匹配推荐、我的待办。 */
import { query } from '../app/db'
import dishService from './dish.service'
import type { EventRow } from './event.service'

class HomeService {
  async summary(
    familyId: number,
    userId: number
  ): Promise<{
    pendingExpressCount: number
    shopping: { total: number; done: number; undone: number }
    eventsToday: EventRow[]
    eventsTomorrow: EventRow[]
    myUpcoming: EventRow | null
    recommendDishes: { id: number; name: string; missingCount: number }[]
  }> {
    const today = new Date()
    const fmt = (d: Date): string =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const todayStr = fmt(today)
    const tomorrowStr = fmt(tomorrow)

    // 并行查询互不依赖的四组数据
    const [pendingExpress, shopping, events, recommend] = await Promise.all([
      this.pendingExpress(familyId),
      this.shoppingProgress(familyId),
      this.eventsInRange(familyId, [todayStr, tomorrowStr]),
      dishService.list({ familyId, keyword: '', category: '', match: true }).then((list) => list.slice(0, 2))
    ])

    return {
      pendingExpressCount: pendingExpress,
      shopping,
      eventsToday: events.filter((e) => e.date === todayStr),
      eventsTomorrow: events.filter((e) => e.date === tomorrowStr),
      myUpcoming: await this.myUpcomingEvent(familyId, userId),
      recommendDishes: recommend
    }
  }

  async pendingExpress(familyId: number): Promise<number> {
    const rows = await query<{ c: number }>(
      'SELECT COUNT(*) AS c FROM express_record WHERE family_id = ? AND taken = 0',
      [familyId]
    )
    return rows[0].c
  }

  async shoppingProgress(familyId: number): Promise<{ total: number; done: number; undone: number }> {
    const rows = await query<{ total: number | string; done: number | string | null }>(
      'SELECT COUNT(*) AS total, SUM(done) AS done FROM shopping_item WHERE family_id = ?',
      [familyId]
    )
    // SUM 对空表返回 NULL，DECIMAL 聚合可能是字符串，统一转数字
    const total = Number(rows[0].total)
    const done = Number(rows[0].done ?? 0)
    return { total, done, undone: total - done }
  }

  async eventsInRange(familyId: number, [start, end]: [string, string]): Promise<EventRow[]> {
    const rows = await query<{
      id: number
      title: string
      event_date: string
      time_str: string | null
      type: EventRow['type']
      assignee_name: string | null
    }>(
      `SELECT e.id, e.title, e.event_date, e.time_str, e.type, assignee.nickname AS assignee_name
       FROM calendar_event e
       LEFT JOIN users assignee ON assignee.id = e.assignee_id
       WHERE e.family_id = ? AND e.event_date >= ? AND e.event_date <= ?`,
      [familyId, start, end]
    )
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      date: r.event_date.slice(0, 10),
      time: r.time_str ?? undefined,
      assignee: r.assignee_name ?? undefined,
      type: r.type
    }))
  }

  /** 指派给我的最近一条未过期事件（首页「我的事件」提示） */
  async myUpcomingEvent(familyId: number, userId: number): Promise<EventRow | null> {
    const rows = await query<{
      id: number
      title: string
      event_date: string
      time_str: string | null
      type: EventRow['type']
    }>(
      `SELECT e.id, e.title, e.event_date, e.time_str, e.type
       FROM calendar_event e
       WHERE e.family_id = ? AND e.assignee_id = ? AND e.event_date >= CURDATE()
       ORDER BY e.event_date ASC LIMIT 1`,
      [familyId, userId]
    )
    if (!rows.length) return null
    const r = rows[0]
    return { id: r.id, title: r.title, date: r.event_date.slice(0, 10), time: r.time_str ?? undefined, type: r.type }
  }
}

export default new HomeService()
