import Router from 'koa-router'
import { verifyParams } from '../middleware/auth.middleware'
const { register, login, getFamilyById } = require('../controller/auth.controller')
import { authRequired } from '../middleware/auth.middleware'

const router = new Router({ prefix: '/api/client/auth' })

router.post('/register', verifyParams, register) // 注册
router.post('/login', verifyParams, login) // 登录
router.get('/getFamilyById', authRequired, getFamilyById) // 获取用户的家庭信息
// router.get('/getUserInfo', authRequired, getUserInfo)

export default router
