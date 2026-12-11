/** 示例中间件 */
const validLogin = async (ctx, next) => {
  const { username, password } = ctx.request.body
  console.log('经过了 user 的 validLogin 中间件', username, password)
  await next()
}

module.exports = { validLogin }
