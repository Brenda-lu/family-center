/** 冰箱路由：/api/fridge 前缀（均需已加入家庭）。 */
import Router from 'koa-router'
// import { authRequired, familyRequired } from '../middleware/auth.middleware'
// import fridgeController from '../controller/fridge.controller'

const router = new Router({ prefix: '/api/fridge' })

// router.get('/', authRequired, familyRequired, fridgeController.list.bind(fridgeController))
// router.post('/', authRequired, familyRequired, fridgeController.add.bind(fridgeController))
// router.delete('/:id', authRequired, familyRequired, fridgeController.remove.bind(fridgeController))

export default router
