/** 密码加密工具模块: 使用 bcrypt 对明文密码做哈希（含随机盐），返回 Promise<string>。*/
const bcrypt = require('bcrypt') // 引入 bcrypt 加密库
const SALT_ROUNDS = 10 // 盐的迭代轮数，值越大越安全但越耗时

/** 密码加密函数 */
const encrypt = (password) => {
  return bcrypt.hash(password, SALT_ROUNDS)
}

/** 密码校验函数 */
const compare = (password, hash) => {
  return bcrypt.compare(password, hash)
}

module.exports = {
  encrypt,
  compare
}
