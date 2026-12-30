/** JWT 工具模块: 提供 token 的签发与校验能力，基于 RS256 非对称加密算法。 */
import jwt from 'jsonwebtoken'
import { PRIVATE_KEY, PUBLIC_KEY } from '../app/config'
import type { UsersRow } from '../types/entities'

// 签发 token：expiresIn 为有效期秒数（默认 1 天）
export function signToken(payload: UsersRow, expiresIn = 60 * 60 * 24): string {
  return jwt.sign(payload, PRIVATE_KEY, { expiresIn, algorithm: 'RS256' })
}

// 校验 token
export function verifyToken(token: string): UsersRow {
  return jwt.verify(token, PUBLIC_KEY, { algorithms: ['RS256'] }) as UsersRow
}
