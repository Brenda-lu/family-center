/** 家庭日历路由：/api/event 前缀（均需已加入家庭）。 */
import Router from 'koa-router'
// import { authRequired, familyRequired } from '../middleware/auth.middleware'
// import eventController from '../controller/event.controller'

const router = new Router({ prefix: '/api/event' })

// 按月查询（日历月视图打点 + 当日列表都用它）
// router.get('/month', authRequired, familyRequired, eventController.month.bind(eventController))
// // 新建事件
// router.post('/', authRequired, familyRequired, eventController.create.bind(eventController))
// // 删除事件（创建者或管理员）
// router.delete('/:id', authRequired, familyRequired, eventController.remove.bind(eventController))

export default router
