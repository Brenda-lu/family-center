/** 首页聚合 controller。 */
const homeService = require('../service/home.service')

class HomeController {
  /** GET /api/home/summary */
  async summary(ctx) {
    const data = await homeService.summary(ctx.member.family_id, ctx.user.id)
    ctx.body = { code: 0, message: 'ok', data }
  }
}

module.exports = new HomeController()
