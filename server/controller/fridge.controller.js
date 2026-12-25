/** 冰箱食材池 controller。 */
const fridgeService = require('../service/fridge.service')

class FridgeController {
  /** GET /api/fridge — 按分组返回 */
  async list(ctx) {
    const data = await fridgeService.list(ctx.member.family_id)
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** POST /api/fridge { groupName, name } */
  async add(ctx) {
    const { groupName, name } = ctx.request.body || {}
    if (!name || !name.trim()) {
      ctx.status = 400
      ctx.body = { code: 400, message: '请填写食材名称', data: null }
      return
    }
    const item = await fridgeService.add(ctx.member.family_id, { groupName, name: name.trim() })
    ctx.body = { code: 0, message: 'ok', data: item }
  }

  /** DELETE /api/fridge/:id */
  async remove(ctx) {
    await fridgeService.remove(ctx.member.family_id, Number(ctx.params.id))
    ctx.body = { code: 0, message: 'ok', data: null }
  }
}

module.exports = new FridgeController()
