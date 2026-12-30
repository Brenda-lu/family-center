/** 家庭路由：/api/family 前缀。 */
import Router from 'koa-router'
// import { authRequired, familyRequired } from '../middleware/auth.middleware'
// import familyController from '../controller/family.controller'

const router = new Router({ prefix: '/api/family' })

// // 创建家庭（成为管理员）
// router.post('/', authRequired, familyController.create.bind(familyController))
// // 凭邀请码加入
// router.post('/join', authRequired, familyController.join.bind(familyController))
// // 家庭信息 + 成员列表
// router.get('/', authRequired, familyRequired, familyController.info.bind(familyController))
// // 重置邀请码（仅家庭管理员）
// router.post('/invite-code/reset', authRequired, familyRequired, familyController.resetInviteCode.bind(familyController))

export default router
