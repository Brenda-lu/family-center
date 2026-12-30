/** 请求日志中间件：记录每个请求的方法、路径、状态码与耗时，便于开发调试与问题排查。 */
import type { Context, Next } from 'koa'

export default async function logger(ctx: Context, next: Next): Promise<void> {
	// 记录请求开始时间
	const start = Date.now()
	await next()

	// 计算耗时并输出访问日志
	const duration = Date.now() - start
	console.log(`${ctx.method} ${ctx.url} ${ctx.status} ${duration}ms`)
}
