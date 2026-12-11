/**
 * 统一错误处理与 404 中间件
 * 需注册在中间件链最外层，统一捕获下游抛出的异常并返回结构化 JSON。
 */
module.exports = async (ctx, next) => {
	try {
		await next();

		// 下游没有任何路由匹配且未输出内容时，返回统一的 404 响应
		if (ctx.status === 404 && !ctx.body) {
			ctx.status = 404;
			ctx.body = { code: 404, message: "接口不存在" };
		}
	} catch (err) {
		// 优先使用错误自带的状态码，缺省为 500
		const status = err.status || err.statusCode || 500;
		ctx.status = status;
		ctx.body = {
			code: status,
			// 非 500 直接暴露错误信息，500 统一返回通用提示，避免泄露内部细节
			message: status === 500 ? "服务器内部错误" : err.message,
		};
		// 派发 error 事件，交由 app.on("error") 统一记录日志
		ctx.app.emit("error", err, ctx);
	}
};
