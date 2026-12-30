/** 跨域（CORS）中间件：统一设置跨域响应头，并直接响应浏览器的预检（OPTIONS）请求。 */
import type { Context, Next } from 'koa'

export default async function cors(ctx: Context, next: Next): Promise<void> {
	// 允许的请求来源（生产环境建议替换为具体域名白名单）
	ctx.set('Access-Control-Allow-Origin', '*')
	// 允许的请求方法
	ctx.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
	// 允许携带的请求头
	ctx.set('Access-Control-Allow-Headers', 'Content-Type,Authorization')
	// 预检请求直接返回 204，不再进入后续中间件
	if (ctx.method === 'OPTIONS') {
		ctx.status = 204
		return
	}
	await next()
}
