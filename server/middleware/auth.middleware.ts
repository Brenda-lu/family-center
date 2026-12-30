/** 鉴权中间件：
 * 1. authRequired  校验 Authorization: Bearer <token>，通过后挂 ctx.user
 * 2. familyRequired  依据 ctx.user 加载家庭成员关系，挂 ctx.member（含 family_id / role / nickname）
 * 3. familyOptional  同上但查不到也放行（member 为 null）
 * 登录/注册接口不挂本中间件。
 */
import type { newContext } from '../types/myKoa'
import type { Next } from 'koa'
import type { UsersRow } from '../types/entities'
import { verifyToken } from '../utils/jwt'
// import type { FamilyMemberContext } from '../types/koa'

// 用户名和密码判空
export const verifyParams = async (ctx: newContext, next: Next) => {
  const { username, password } = ctx.request.body
  if (!username || !password) {
    return ctx.app.emit('error', { code: 400, msg: '用户名密码不能为空' }, ctx)
  }

  await next()
}

// 登录态校验：无 token 或校验失败直接返回 401，不再向后执行
export async function authRequired(ctx: newContext, next: Next) {
  const header = ctx.headers['authorization'] || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    return ctx.app.emit('error', { code: 401, msg: '未登录' }, ctx)
  }

  let userResult: UsersRow
  try {
    userResult = verifyToken(token)
  } catch {
    return ctx.app.emit('error', { code: 401, msg: '登录已过期，请重新登录' }, ctx)
  }

  ctx.user = userResult
  await next()
}

/* ---------------------------------- 以下未确认 --------------------------------- */
// /** 家庭上下文校验：第一期一个用户只属于一个家庭，查不到成员关系视为未加入家庭 */
// export async function familyRequired(ctx: Context, next: Next): Promise<void> {
//   const rows = await query<FamilyMemberContext>(
//     `SELECT m.id AS member_id, m.family_id, m.role, a.nickname, a.username
//      FROM family_member m JOIN users a ON a.id = m.user_id
//      WHERE m.user_id = ?`,
//     [ctx.user?.id]
//   )
//   if (!rows.length) {
//     ctx.status = 403
//     ctx.body = { code: 403, message: '尚未加入家庭', data: null }
//     return
//   }
//   ctx.member = rows[0]
//   await next()
// }

// /** 家庭上下文（可选版）：查到就挂 ctx.member，查不到放行。用于未加入家庭也能访问、
//  * 但加入后行为增强的接口（如菜谱列表的冰箱匹配）。 */
// export async function familyOptional(ctx: Context, next: Next): Promise<void> {
//   const rows = await query<FamilyMemberContext>(
//     'SELECT id AS member_id, family_id, role FROM family_member WHERE user_id = ?',
//     [ctx.user?.id]
//   )
//   ctx.member = rows[0] ?? null
//   await next()
// }
