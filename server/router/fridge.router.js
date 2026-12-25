/** 冰箱路由：/api/fridge 前缀（均需已加入家庭）。 */
const Router = require('koa-router')
const { authRequired, familyRequired } = require('../middleware/auth.middleware')
const fridgeController = require('../controller/fridge.controller')

const router = new Router({ prefix: '/api/fridge' })

router.get('/', authRequired, familyRequired, fridgeController.list)
router.post('/', authRequired, familyRequired, fridgeController.add)
router.delete('/:id', authRequired, familyRequired, fridgeController.remove)

module.exports = router
