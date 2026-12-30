/** 用户 controller（学习用练习模块，正式业务在 auth.controller.ts）。 */
import type { Context } from 'koa'
import userService from '../service/user.service'

class UserController {
	registerHandle(ctx: Context): void {
		const { username, password } = (ctx.request.body as Record<string, string>) || {}
		console.log(username, password)
		ctx.body = { code: 0, msg: '注册成功' }
	}

	loginHandle(ctx: Context): void {
		ctx.body = { token: '' }
	}

	// 示例接口：依据路径参数 id 查询用户（演示 controller → service → db 完整链路）
	// 原 JS 版调用了不存在的 findById，TS 转换时在 service 补上了实现
	async getUser(ctx: Context): Promise<void> {
		const user = await userService.findById(Number(ctx.params.id))
		ctx.body = { code: 0, data: user }
	}
}

export default new UserController()
