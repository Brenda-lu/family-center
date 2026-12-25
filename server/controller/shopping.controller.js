/** 采购清单 controller。 */
const shoppingService = require('../service/shopping.service')
const dishService = require('../service/dish.service')

class ShoppingController {
  /** GET /api/shopping */
  async list(ctx) {
    const data = await shoppingService.list(ctx.member.family_id)
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** POST /api/shopping { name, groupName?, from? } */
  async create(ctx) {
    const { name, groupName, from } = ctx.request.body || {}
    if (!name || !name.trim()) {
      ctx.status = 400
      ctx.body = { code: 400, message: '请填写条目内容', data: null }
      return
    }
    const data = await shoppingService.create(ctx.member.family_id, ctx.user.id, {
      name: name.trim(),
      groupName,
      from
    })
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** POST /api/shopping/from-dish { dishId } — 把菜谱缺失食材一键加入清单 */
  async createFromDish(ctx) {
    const { dishId } = ctx.request.body || {}
    if (!dishId) {
      ctx.status = 400
      ctx.body = { code: 400, message: '缺少 dishId', data: null }
      return
    }
    const dish = await dishService.detail(Number(dishId), ctx.member.family_id)
    if (!dish) {
      ctx.status = 404
      ctx.body = { code: 404, message: '菜谱不存在', data: null }
      return
    }
    const missingIngredients = dish.ingredients.filter((i) => !i.have)
    if (!missingIngredients.length) {
      ctx.body = { code: 0, message: '食材都齐了，无需加清单', data: { inserted: 0 } }
      return
    }
    const inserted = await shoppingService.createFromDish(ctx.member.family_id, ctx.user.id, {
      id: dish.id,
      name: dish.name,
      missingIngredients
    })
    ctx.body = { code: 0, message: 'ok', data: { inserted } }
  }

  /** PUT /api/shopping/:id { name?, groupName?, done?, version } — version 乐观锁 */
  async update(ctx) {
    const { name, groupName, done, version } = ctx.request.body || {}
    const data = await shoppingService.update(ctx.member.family_id, Number(ctx.params.id), {
      name,
      groupName,
      done,
      version
    })
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** DELETE /api/shopping/:id */
  async remove(ctx) {
    await shoppingService.remove(ctx.member.family_id, Number(ctx.params.id))
    ctx.body = { code: 0, message: 'ok', data: null }
  }
}

module.exports = new ShoppingController()
