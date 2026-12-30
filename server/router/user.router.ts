/** 用户路由模块（学习用练习模块）
 * 定义以 /user 为前缀的相关接口。
 */
import Router from 'koa-router'
import { validRegister, validLogin } from '../middleware/user.middleware'
import userController from '../controller/user.controller'

const userRouter = new Router({ prefix: '/user' })
// 用户注册
userRouter.post('/register', validRegister, userController.registerHandle.bind(userController))
// 返回 token 与校验结果
userRouter.get('/login', validLogin, userController.loginHandle.bind(userController))

// 依据 id 查询用户（演示完整分层链路）
// 注意：需定义在具体路径之后，避免误匹配为 id
userRouter.get('/:id', userController.getUser.bind(userController))

export default userRouter
