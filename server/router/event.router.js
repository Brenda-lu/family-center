/** 家庭日历路由：/api/event 前缀（均需已加入家庭）。 */
const Router = require('koa-router')
const { authRequired, familyRequired } = require('../middleware/auth.middleware')
const eventController = require('../controller/event.controller')

const router = new Router({ prefix: '/api/event' })

// 按月查询（日历月视图打点 + 当日列表都用它）
router.get('/month', authRequired, familyRequired, eventController.month)
// 新建事件
router.post('/', authRequired, familyRequired, eventController.create)
// 删除事件（创建者或管理员）
router.delete('/:id', authRequired, familyRequired, eventController.remove)

module.exports = router
