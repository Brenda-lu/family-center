/** 家庭日历事件 service：按月查询、新建、删除。 */
const db = require('../app/db')
const { EVENT_TYPES } = require('./event.types')

class EventService {
  /** GET /month?year=&month=：该月全部事件（含指派人与创建人昵称）。 */
  async month(familyId, year, month) {
    const firstDay = `${year}-${String(month).padStart(2, '0')}-01`
    const nextMonth = month === 12 ? `${Number(year) + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`
    const [rows] = await db.execute(
      `SELECT e.id, e.title, e.event_date, e.time_str, e.type, e.assignee_id,
              assignee.nickname AS assignee_name, creator.nickname AS creator_name
       FROM calendar_event e
       LEFT JOIN client_account assignee ON assignee.id = e.assignee_id
       JOIN client_account creator ON creator.id = e.creator_id
       WHERE e.family_id = ? AND e.event_date >= ? AND e.event_date < ?
       ORDER BY e.event_date ASC, e.id ASC`,
      [familyId, firstDay, nextMonth]
    )
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      date: String(r.event_date).slice(0, 10),
      time: r.time_str || undefined,
      assignee: r.assignee_name || undefined,
      assigneeId: r.assignee_id || undefined,
      type: r.type,
      creator: r.creator_name
    }))
  }

  /** 新建事件。type 必须在枚举内；指派人必须是本家庭成员。 */
  async create(familyId, userId, { title, date, time, assigneeId, type }) {
    if (!title || !title.trim()) {
      const err = new Error('请填写事项内容')
      err.code = 400
      throw err
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) {
      const err = new Error('日期格式应为 YYYY-MM-DD')
      err.code = 400
      throw err
    }
    if (!EVENT_TYPES.includes(type)) {
      const err = new Error('事件类型不合法')
      err.code = 400
      throw err
    }
    if (assigneeId) {
      const [rows] = await db.execute('SELECT id FROM family_member WHERE family_id = ? AND user_id = ?', [
        familyId,
        assigneeId
      ])
      if (!rows.length) {
        const err = new Error('指派对象不在本家庭')
        err.code = 400
        throw err
      }
    }
    const [result] = await db.execute(
      'INSERT INTO calendar_event (family_id, creator_id, title, event_date, time_str, assignee_id, type) VALUES (?,?,?,?,?,?,?)',
      [familyId, userId, title.trim(), date, time || null, assigneeId || null, type]
    )
    return { id: result.insertId }
  }

  /** 删除事件：创建者或家庭管理员可删。 */
  async remove(familyId, id, userId, role) {
    const [rows] = await db.execute('SELECT creator_id FROM calendar_event WHERE id = ? AND family_id = ?', [id, familyId])
    if (!rows.length) {
      const err = new Error('事件不存在')
      err.code = 404
      throw err
    }
    if (rows[0].creator_id !== userId && role !== 'admin') {
      const err = new Error('只有创建者或管理员可以删除')
      err.code = 403
      throw err
    }
    await db.execute('DELETE FROM calendar_event WHERE id = ?', [id])
    return true
  }
}

module.exports = new EventService()
