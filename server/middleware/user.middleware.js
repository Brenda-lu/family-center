const { createUser, findByName } = require('../service/user.service.js')
const { encrypt, compare } = require('../utils/bcryptPass.js')

/** 用户注册校验中间件 */
const validRegister = async (ctx, next) => {
  const { username, password } = ctx.request.body
  console.log(username, password)
  // 校验用户名密码是否为空
  if (!username || !password) {
    ctx.body = { code: 400, msg: '用户名密码不能为空' }
    return
  }

  // 校验用户名是否存在
  const hasUser = await findByName(username)
  if (hasUser.length > 0) {
    ctx.body = { code: 400, msg: '用户名已存在' }
    return
  }

  // 加密密码
  password = await encrypt(password)

  // 创建用户
  await createUser(username, password)

  await next()
}

/** 用户登录校验中间件 */
const validLogin = async (ctx, next) => {
  const { username, password } = ctx.request.body

  // 校验用户名密码是否为空
  if (!username || !password) {
    ctx.body = { code: 400, msg: '用户名密码不能为空' }
    return
  }

  // 校验用户名是否存在
  const hasUser = await findByName(username)
  console.log(hasUser)
  if (!hasUser) {
    ctx.body = { code: 400, msg: '用户名不存在' }
    return
  }

  console.log('经过了 user 的 validLogin 中间件', username, password)
  await next()
}

module.exports = { validRegister, validLogin }
