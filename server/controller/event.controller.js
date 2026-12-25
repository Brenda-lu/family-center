/** 家庭日历事件 controller。 */
const eventService = require('../service/event.service')

class EventController {
  /** GET /api/event/month?year=2026&month=12 */
  async month(ctx) {
    const year = Number(ctx.query.year)
    const month = Number(ctx.query.month)
    if (!year || !month || month < 1 || month > 12) {
      ctx.status = 400
      ctx.body = { code: 400, message: 'year 与 month 参数不合法', data: null }
      return
    }
    const data = await eventService.month(ctx.member.family_id, year, month)
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** POST /api/event { title, date, time?, assigneeId?, type } */
  async create(ctx) {
    const { title, date, time, assigneeId, type } = ctx.request.body || {}
    const data = await eventService.create(ctx.member.family_id, ctx.user.id, {
      title,
      date,
      time,
      assigneeId: assigneeId ? Number(assigneeId) : null,
      type: type || '其他'
    })
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** DELETE /api/event/:id（创建者或管理员） */
  async remove(ctx) {
    await eventService.remove(ctx.member.family_id, Number(ctx.params.id), ctx.user.id, ctx.member.role)
    ctx.body = { code: 0, message: 'ok', data: null }
  }
}

module.exports = new EventController()
