/** 家庭路由：/api/family 前缀。 */
const Router = require('koa-router')
const { authRequired, familyRequired } = require('../middleware/auth.middleware')
const familyController = require('../controller/family.controller')

const router = new Router({ prefix: '/api/family' })

// 创建家庭（成为管理员）
router.post('/', authRequired, familyController.create)
// 凭邀请码加入
router.post('/join', authRequired, familyController.join)
// 家庭信息 + 成员列表
router.get('/', authRequired, familyRequired, familyController.info)
// 重置邀请码（仅家庭管理员）
router.post('/invite-code/reset', authRequired, familyRequired, familyController.resetInviteCode)

module.exports = router
