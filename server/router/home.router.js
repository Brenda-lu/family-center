/** 首页聚合路由：/api/home 前缀。 */
const Router = require('koa-router')
const { authRequired, familyRequired } = require('../middleware/auth.middleware')
const homeController = require('../controller/home.controller')

const router = new Router({ prefix: '/api/home' })

// 一屏聚合：待取快递 / 清单进度 / 今明事件 / 冰箱匹配推荐 / 我的待办
router.get('/summary', authRequired, familyRequired, homeController.summary)

module.exports = router
