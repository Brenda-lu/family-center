/** 首页聚合路由：/api/home 前缀。 */
import Router from 'koa-router'
// import { authRequired, familyRequired } from '../middleware/auth.middleware'
// import homeController from '../controller/home.controller'

const router = new Router({ prefix: '/api/home' })

// 一屏聚合：待取快递 / 清单进度 / 今明事件 / 冰箱匹配推荐 / 我的待办
// router.get('/summary', authRequired, familyRequired, homeController.summary.bind(homeController))

export default router
