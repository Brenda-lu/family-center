/** 菜谱路由：/api/dish 前缀。菜谱是全局库，家庭成员才可读（鉴权后不强制已加入家庭，便于注册前浏览）。 */
import Router from 'koa-router'
// import { authRequired, familyOptional, familyRequired } from '../middleware/auth.middleware'
// import dishController from '../controller/dish.controller'

const router = new Router({ prefix: '/api/dish' })

// // 菜谱列表（match=1 开启冰箱匹配推荐；未加入家庭也可浏览，但无匹配）
// router.get('/', authRequired, familyOptional, dishController.list.bind(dishController))
// // 菜谱详情（用料标注有/缺，需要家庭上下文）
// router.get('/:id', authRequired, familyRequired, dishController.detail.bind(dishController))

export default router
