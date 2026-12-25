/** 认证路由：/api/auth 前缀。 */
const Router = require('koa-router')
const { authRequired } = require('../middleware/auth.middleware')
const authController = require('../controller/auth.controller')

const router = new Router({ prefix: '/api/auth' })

// 注册（可选 inviteCode 直接加入家庭）
router.post('/register', authController.register)
// 登录
router.post('/login', authController.login)
// 刷新访问令牌
router.post('/refresh', authController.refresh)
// 当前用户与家庭信息
router.get('/me', authRequired, authController.me)

module.exports = router
