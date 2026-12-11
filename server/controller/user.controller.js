const { signToken, verifyToken } = require("../utils/jwt");
const userService = require("../service/user.service");

class userController {
	// 示例接口：生成 token 并立即校验后返回
	toUserPage(ctx) {
		const token = signToken({ userId: 1 });
		const result = verifyToken(token);

		ctx.body = {
			token,
			result,
		};
	}

	// 示例接口：依据路径参数 id 查询用户（演示 controller → service → db 完整链路）
	async getUser(ctx) {
		const user = await userService.findById(ctx.params.id);
		ctx.body = { code: 0, data: user };
	}
}

module.exports = new userController();
