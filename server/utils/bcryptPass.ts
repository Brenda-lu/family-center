/** 密码加密工具模块: 使用 bcrypt 对明文密码做哈希（含随机盐）。 */
import bcrypt from 'bcrypt'
const SALT_ROUNDS = 10 // 盐的迭代轮数，值越大越安全但越耗时

// 加密
export function encrypt(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

// 校验
export function compare(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}
