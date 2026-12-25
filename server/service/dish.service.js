/** 菜谱 service：列表（含冰箱匹配）、详情。 */
const db = require('../app/db')
const fridgeService = require('./fridge.service')

class DishService {
  /** 家庭冰箱里是否备有某食材：食材名是冰箱标签名的子串即视为有（「鸡蛋」⊂「鸡蛋 8 个」） */
  async getFridgeNames(familyId) {
    const tags = await fridgeService.list(familyId)
    return tags.flatMap((g) => g.items.map((i) => i.name))
  }

  matchIngredient(ingredientName, fridgeNames) {
    return fridgeNames.some((n) => n.includes(ingredientName) || ingredientName.includes(n))
  }

  /** 菜谱列表。match=true 时计算每个菜的缺失食材并按缺失数升序（冰箱匹配推荐）。 */
  async list({ familyId, keyword, category, match }) {
    const where = ['status = ?']
    const params = ['online']
    if (keyword) {
      where.push('name LIKE ?')
      params.push(`%${keyword}%`)
    }
    if (category) {
      where.push('category = ?')
      params.push(category)
    }
    const [dishes] = await db.execute(
      `SELECT id, name, category, minutes, difficulty FROM dish WHERE ${where.join(' AND ')} ORDER BY id DESC`,
      params
    )
    if (!dishes.length) return []

    const [allIngredients] = await db.execute(
      `SELECT dish_id, name FROM dish_ingredient WHERE dish_id IN (${dishes.map(() => '?').join(',')})`,
      dishes.map((d) => d.id)
    )
    const fridgeNames = familyId ? await this.getFridgeNames(familyId) : []

    return dishes.map((dish) => {
      const ingredients = allIngredients.filter((i) => i.dish_id === dish.id)
      const missing = match && familyId ? ingredients.filter((i) => !this.matchIngredient(i.name, fridgeNames)).map((i) => i.name) : []
      return {
        id: dish.id,
        name: dish.name,
        category: dish.category,
        minutes: dish.minutes,
        difficulty: dish.difficulty,
        missingCount: missing.length,
        missing
      }
    }).sort((a, b) => a.missingCount - b.missingCount)
  }

  /** 菜谱详情：用料逐项标注冰箱有/缺。 */
  async detail(dishId, familyId) {
    const [dishes] = await db.execute(
      'SELECT id, name, category, minutes, difficulty, steps FROM dish WHERE id = ? AND status = ?',
      [dishId, 'online']
    )
    if (!dishes.length) return null
    const dish = dishes[0]
    const [ingredients] = await db.execute('SELECT name, amount FROM dish_ingredient WHERE dish_id = ?', [dishId])
    const fridgeNames = familyId ? await this.getFridgeNames(familyId) : []

    let steps = []
    try {
      steps = typeof dish.steps === 'string' ? JSON.parse(dish.steps) : dish.steps
    } catch {
      steps = []
    }

    return {
      id: dish.id,
      name: dish.name,
      category: dish.category,
      minutes: dish.minutes,
      difficulty: dish.difficulty,
      steps,
      ingredients: ingredients.map((i) => ({
        name: i.name,
        amount: i.amount,
        have: this.matchIngredient(i.name, fridgeNames)
      }))
    }
  }
}

module.exports = new DishService()
