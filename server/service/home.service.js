/** 首页聚合 service：一屏看全家 —— 待取快递、清单进度、今明事件、冰箱匹配推荐、我的待办。 */
const db = require('../app/db')
const dishService = require('./dish.service')

class HomeService {
  async summary(familyId, userId) {
    const today = new Date()
    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const todayStr = fmt(today)
    const tomorrowStr = fmt(tomorrow)

    // 并行查询互不依赖的四组数据
    const [pendingExpress, shopping, events, recommend] = await Promise.all([
      this.pendingExpress(familyId),
      this.shoppingProgress(familyId),
      this.eventsInRange(familyId, [todayStr, tomorrowStr]),
      dishService.list({ familyId, match: true }).then((list) => list.slice(0, 2))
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

  async pendingExpress(familyId) {
    const [rows] = await db.execute('SELECT COUNT(*) AS c FROM express_record WHERE family_id = ? AND taken = 0', [familyId])
    return rows[0].c
  }

  async shoppingProgress(familyId) {
    const [rows] = await db.execute(
      'SELECT COUNT(*) AS total, SUM(done) AS done FROM shopping_item WHERE family_id = ?',
      [familyId]
    )
    // SUM 对空表返回 NULL，DECIMAL 聚合可能是字符串，统一转数字
    return { total: Number(rows[0].total), done: Number(rows[0].done || 0), undone: Number(rows[0].total) - Number(rows[0].done || 0) }
  }

  async eventsInRange(familyId, [start, end]) {
    const [rows] = await db.execute(
      `SELECT e.id, e.title, e.event_date, e.time_str, e.type, assignee.nickname AS assignee_name
       FROM calendar_event e
       LEFT JOIN client_account assignee ON assignee.id = e.assignee_id
       WHERE e.family_id = ? AND e.event_date >= ? AND e.event_date <= ?`,
      [familyId, start, end]
    )
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      date: String(r.event_date).slice(0, 10),
      time: r.time_str || undefined,
      assignee: r.assignee_name || undefined,
      type: r.type
    }))
  }

  /** 指派给我的最近一条未过期事件（首页「我的事件」提示） */
  async myUpcomingEvent(familyId, userId) {
    const [rows] = await db.execute(
      `SELECT e.id, e.title, e.event_date, e.time_str, e.type
       FROM calendar_event e
       WHERE e.family_id = ? AND e.assignee_id = ? AND e.event_date >= CURDATE()
       ORDER BY e.event_date ASC LIMIT 1`,
      [familyId, userId]
    )
    if (!rows.length) return null
    const r = rows[0]
    return { id: r.id, title: r.title, date: String(r.event_date).slice(0, 10), time: r.time_str || undefined, type: r.type }
  }
}

module.exports = new HomeService()
