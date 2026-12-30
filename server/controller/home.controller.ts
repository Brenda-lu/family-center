/** 首页聚合 controller。 */
import type { Context } from 'koa'
import homeService from '../service/home.service'

class HomeController {
	/** GET /api/home/summary */
	async summary(ctx: Context): Promise<void> {
		const data = await homeService.summary(ctx.member!.family_id, ctx.user!.id)
		ctx.body = { code: 0, message: 'ok', data }
	}
}

export default new HomeController()
