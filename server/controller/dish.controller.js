/** 菜谱 controller。 */
const dishService = require('../service/dish.service')

class DishController {
  /** GET /api/dish?keyword=&category=&match=1 */
  async list(ctx) {
    const { keyword, category, match } = ctx.query
    const data = await dishService.list({
      familyId: ctx.member ? ctx.member.family_id : null,
      keyword: keyword || '',
      category: category || '',
      match: match === '1' || match === 'true'
    })
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** GET /api/dish/:id */
  async detail(ctx) {
    const dish = await dishService.detail(Number(ctx.params.id), ctx.member ? ctx.member.family_id : null)
    if (!dish) {
      ctx.status = 404
      ctx.body = { code: 404, message: '菜谱不存在', data: null }
      return
    }
    ctx.body = { code: 0, message: 'ok', data: dish }
  }
}

module.exports = new DishController()
