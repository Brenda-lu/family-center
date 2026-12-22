/** 用户路由模块
 * 定义以 /user 为前缀的相关接口。
 */
const Router = require('koa-router')
const { validRegister, validLogin } = require('../middleware/user.middleware.js')
const { registerHandle, loginHandle, getUser } = require('../controller/user.controller.js')

const userRouter = new Router({ prefix: '/user' })
// 用户注册
userRouter.post('/register', validRegister, registerHandle)
// 返回 token 与校验结果
userRouter.get('/login', validLogin, loginHandle)

// 依据 id 查询用户（演示完整分层链路）
// 注意：需定义在具体路径之后，避免误匹配为 id
userRouter.get('/:id', getUser)

module.exports = userRouter
