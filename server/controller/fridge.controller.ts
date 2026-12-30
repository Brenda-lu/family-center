/** 冰箱食材池 controller。 */
import type { Context } from 'koa'
import fridgeService from '../service/fridge.service'

class FridgeController {
	/** GET /api/fridge — 按分组返回 */
	async list(ctx: Context): Promise<void> {
		const data = await fridgeService.list(ctx.member!.family_id)
		ctx.body = { code: 0, message: 'ok', data }
	}

	/** POST /api/fridge { groupName, name } */
	async add(ctx: Context): Promise<void> {
		const { groupName, name } = (ctx.request.body as Record<string, string>) || {}
		if (!name || !name.trim()) {
			ctx.status = 400
			ctx.body = { code: 400, message: '请填写食材名称', data: null }
			return
		}
		const item = await fridgeService.add(ctx.member!.family_id, { groupName, name: name.trim() })
		ctx.body = { code: 0, message: 'ok', data: item }
	}

	/** DELETE /api/fridge/:id */
	async remove(ctx: Context): Promise<void> {
		await fridgeService.remove(ctx.member!.family_id, Number(ctx.params.id))
		ctx.body = { code: 0, message: 'ok', data: null }
	}
}

export default new FridgeController()
