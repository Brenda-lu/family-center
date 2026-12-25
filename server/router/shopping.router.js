/** 采购清单路由：/api/shopping 前缀（均需已加入家庭）。 */
const Router = require('koa-router')
const { authRequired, familyRequired } = require('../middleware/auth.middleware')
const shoppingController = require('../controller/shopping.controller')

const router = new Router({ prefix: '/api/shopping' })

router.get('/', authRequired, familyRequired, shoppingController.list)
router.post('/', authRequired, familyRequired, shoppingController.create)
// 按菜谱缺失食材一键加清单
router.post('/from-dish', authRequired, familyRequired, shoppingController.createFromDish)
// 乐观锁更新：body 必须带 version，冲突返回 409
router.put('/:id', authRequired, familyRequired, shoppingController.update)
router.delete('/:id', authRequired, familyRequired, shoppingController.remove)

module.exports = router
