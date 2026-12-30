/** 负责创建 Koa 实例，并依次挂载中间件与路由，最后导出应用实例。 */
import Koa from 'koa'
import bodyParser from 'koa-bodyparser'
import { registerRoutes } from '../router'
import errorHandler from '../middleware/common/errorHandler'
import logger from '../middleware/common/logger'
import cors from '../middleware/common/cors'
import security from '../middleware/common/security'
import { error } from './ctxBody'

const app = new Koa()

app.use(errorHandler) // 错误处理需在最外层，才能捕获其后所有中间件的异常
app.use(security) // 设置安全响应头
app.use(cors) // 处理跨域请求
app.use(logger) // 记录访问日志
app.use(bodyParser()) // 注册请求体解析中间件，挂载后可通过 ctx.request.body 获取请求数据
registerRoutes(app) // 扫描并注册 router 目录下所有路由

// 监听应用级别的 error 事件，记录中间件链中抛出的异常
app.on('error', error)

export default app
