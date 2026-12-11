/** 负责创建 Koa 实例，并依次挂载中间件与路由，最后导出应用实例。*/
const Koa = require("koa");
const bodyParser = require("koa-bodyparser");
const useRouter = require("../router");
const errorHandler = require("../middleware/common/errorHandler");
const logger = require("../middleware/common/logger");
const cors = require("../middleware/common/cors");
const security = require("../middleware/common/security");
const app = new Koa();

app.useRoute = useRouter; // 将路由注册函数挂载到 app 上，便于在函数内部通过 this 正确指向 app 实例
app.use(errorHandler); // 错误处理需在最外层，才能捕获其后所有中间件的异常
app.use(security); // 设置安全响应头
app.use(cors); // 处理跨域请求
app.use(logger); // 记录访问日志
app.use(bodyParser()); // 注册请求体解析中间件，挂载后可通过 ctx.request.body 获取请求数据
app.useRoute(); // 执行路由注册，把 router 目录下所有路由挂载到应用上

// 监听应用级别的 error 事件，记录中间件链中抛出的异常
app.on("error", (err, ctx) => {
	console.log(err);
});

module.exports = app;
