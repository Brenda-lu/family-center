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
		// 优先使用错误自带的状态码；业务错误约定带数字 err.code（如 409 冲突），mysql 的字符串错误码（如 ER_DUP_ENTRY）不在此列
		const businessCode =
			typeof err.code === "number" && err.code >= 400 && err.code < 500 ? err.code : 0;
		const status = err.status || err.statusCode || businessCode || 500;
		ctx.status = status;
		ctx.body = {
			code: status,
			// 非 500 直接暴露错误信息，500 统一返回通用提示，避免泄露内部细节
			message: status === 500 ? "服务器内部错误" : err.message,
			// 业务错误可附带数据（如清单 409 冲突时返回 currentVersion）
			data: err.data ?? null,
		};
		// 派发 error 事件，交由 app.on("error") 统一记录日志
		ctx.app.emit("error", err, ctx);
	}
};
