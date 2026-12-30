/**
 * 统一错误处理与 404 中间件
 * 需注册在中间件链最外层，统一捕获下游抛出的异常并返回结构化 JSON。
 */
import type { Context, Next } from 'koa'
import { HttpError } from '../../utils/httpError'

export default async function errorHandler(ctx: Context, next: Next): Promise<void> {
	try {
		await next()

		// 下游没有任何路由匹配且未输出内容时，返回统一的 404 响应
		if (ctx.status === 404 && !ctx.body) {
			ctx.status = 404
			ctx.body = { code: 404, message: '接口不存在' }
		}
	} catch (unknownErr) {
		// strict 模式下 catch 是 unknown，先收窄出用得到的字段
		const err = unknownErr as { status?: number; statusCode?: number; message?: string; data?: unknown }
		// 业务错误统一用 HttpError（code 为 400-499 数字），据此转成对应状态码
		const businessCode = unknownErr instanceof HttpError ? unknownErr.code : 0
		const status = err.status || err.statusCode || (businessCode >= 400 && businessCode < 500 ? businessCode : 0) || 500
		ctx.status = status
		ctx.body = {
			code: status,
			// 非 500 直接暴露错误信息，500 统一返回通用提示，避免泄露内部细节
			message: status === 500 ? '服务器内部错误' : err.message || '服务器内部错误',
			// 业务错误可附带数据（如清单 409 冲突时返回 currentVersion）
			data: err.data ?? null,
		}
		// 派发 error 事件，交由 app.on('error') 统一记录日志
		ctx.app.emit('error', unknownErr as Error, ctx)
	}
}
