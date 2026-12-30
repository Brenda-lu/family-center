/** 用户注册/登录校验中间件（学习用练习模块）。 */
import type { Context, Next } from 'koa'
import userService from '../service/user.service'
import { encrypt } from '../utils/bcryptPass'

/** 用户注册校验中间件 */
export async function validRegister(ctx: Context, next: Next): Promise<void> {
	const { username } = (ctx.request.body as Record<string, string>) || {}
	let { password } = (ctx.request.body as Record<string, string>) || {}
	console.log(username, password)
	// 校验用户名密码是否为空
	if (!username || !password) {
		ctx.body = { code: 400, msg: '用户名密码不能为空' }
		return
	}

	// 校验用户名是否存在
	const hasUser = await userService.findByName(username)
	if (hasUser.length > 0) {
		ctx.body = { code: 400, msg: '用户名已存在' }
		return
	}

	// 加密密码（原 JS 版对 const 解构的 password 重新赋值，运行时会 TypeError，已改为局部变量）
	password = await encrypt(password)

	// 创建用户
	await userService.createUser(username, password)

	await next()
}

/** 用户登录校验中间件 */
export async function validLogin(ctx: Context, next: Next): Promise<void> {
	const { username, password } = (ctx.request.body as Record<string, string>) || {}

	// 校验用户名密码是否为空
	if (!username || !password) {
		ctx.body = { code: 400, msg: '用户名密码不能为空' }
		return
	}

	// 校验用户名是否存在
	const hasUser = await userService.findByName(username)
	if (!hasUser.length) {
		ctx.body = { code: 400, msg: '用户名不存在' }
		return
	}

	console.log('经过了 user 的 validLogin 中间件', username, password)
	await next()
}
