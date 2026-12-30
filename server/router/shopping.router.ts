/** 采购清单路由：/api/shopping 前缀（均需已加入家庭）。 */
import Router from 'koa-router'
// import { authRequired, familyRequired } from '../middleware/auth.middleware'
// import shoppingController from '../controller/shopping.controller'

const router = new Router({ prefix: '/api/shopping' })

// router.get('/', authRequired, familyRequired, shoppingController.list.bind(shoppingController))
// router.post('/', authRequired, familyRequired, shoppingController.create.bind(shoppingController))
// // 按菜谱缺失食材一键加清单
// router.post('/from-dish', authRequired, familyRequired, shoppingController.createFromDish.bind(shoppingController))
// // 乐观锁更新：body 必须带 version，冲突返回 409
// router.put('/:id', authRequired, familyRequired, shoppingController.update.bind(shoppingController))
// router.delete('/:id', authRequired, familyRequired, shoppingController.remove.bind(shoppingController))

export default router
