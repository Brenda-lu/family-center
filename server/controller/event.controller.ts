/** 家庭日历事件 controller。 */
import type { Context } from 'koa'
import eventService from '../service/event.service'
import type { EventType } from '../service/event.types'

class EventController {
	/** GET /api/event/month?year=2026&month=12 */
	async month(ctx: Context): Promise<void> {
		const year = Number(ctx.query.year)
		const month = Number(ctx.query.month)
		if (!year || !month || month < 1 || month > 12) {
			ctx.status = 400
			ctx.body = { code: 400, message: 'year 与 month 参数不合法', data: null }
			return
		}
		const data = await eventService.month(ctx.member!.family_id, year, month)
		ctx.body = { code: 0, message: 'ok', data }
	}

	/** POST /api/event { title, date, time?, assigneeId?, type } */
	async create(ctx: Context): Promise<void> {
		const body = (ctx.request.body as Record<string, string | number>) || {}
		const data = await eventService.create(ctx.member!.family_id, ctx.user!.id, {
			title: String(body.title ?? ''),
			date: String(body.date ?? ''),
			time: body.time ? String(body.time) : undefined,
			assigneeId: body.assigneeId ? Number(body.assigneeId) : null,
			type: (body.type as EventType) || '其他',
		})
		ctx.body = { code: 0, message: 'ok', data }
	}

	/** DELETE /api/event/:id（创建者或管理员） */
	async remove(ctx: Context): Promise<void> {
		await eventService.remove(ctx.member!.family_id, Number(ctx.params.id), ctx.user!.id, ctx.member!.role)
		ctx.body = { code: 0, message: 'ok', data: null }
	}
}

export default new EventController()
