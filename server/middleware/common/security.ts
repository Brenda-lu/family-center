/** 安全响应头中间件：设置若干常用安全响应头，降低 XSS、点击劫持、MIME 嗅探等风险。 */
import type { Context, Next } from 'koa'

export default async function security(ctx: Context, next: Next): Promise<void> {
	// 禁止浏览器对响应内容做 MIME 类型嗅探
	ctx.set('X-Content-Type-Options', 'nosniff')
	// 限制页面被其他站点通过 iframe 嵌套
	ctx.set('X-Frame-Options', 'SAMEORIGIN')
	// 控制 Referer 的发送策略
	ctx.set('Referrer-Policy', 'no-referrer-when-downgrade')
	await next()
}
