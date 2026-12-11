/** 示例中间件 */
const passed = async (ctx, next) => {
	console.log("经过了 user 的 passed 中间件");
	await next();
};

module.exports = { passed };
