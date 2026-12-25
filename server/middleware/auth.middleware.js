/** 鉴权中间件：
 * 1. authRequired  校验 Authorization: Bearer <token>，通过后挂 ctx.user
 * 2. familyRequired  依据 ctx.user 加载家庭成员关系，挂 ctx.member（含 family_id / role / nickname）
 * 登录/注册接口只挂 authRequired 之前的校验逻辑，不挂本中间件。
 */
const { verifyToken } = require('../utils/jwt')
const db = require('../app/db')

/** 登录态校验：无 token 或校验失败直接返回 401，不再向后执行 */
const authRequired = async (ctx, next) => {
  const header = ctx.headers['authorization'] || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    ctx.status = 401
    ctx.body = { code: 401, message: '未登录', data: null }
    return
  }
  try {
    const payload = verifyToken(token)
    if (payload.type === 'refresh') {
      ctx.status = 401
      ctx.body = { code: 401, message: '请使用访问令牌', data: null }
      return
    }
    ctx.user = { id: payload.userId, username: payload.username }
  } catch (err) {
    ctx.status = 401
    ctx.body = { code: 401, message: '登录已过期，请重新登录', data: null }
    return
  }
  // 注意：next 必须在 try 之外执行，否则下游抛出的业务错误（400/403/409）会被这里误捕获成 401
  await next()
}

/** 家庭上下文校验：第一期一个用户只属于一个家庭，查不到成员关系视为未加入家庭 */
const familyRequired = async (ctx, next) => {
  const [rows] = await db.execute(
    `SELECT m.id AS member_id, m.family_id, m.role, a.nickname, a.username
     FROM family_member m JOIN client_account a ON a.id = m.user_id
     WHERE m.user_id = ?`,
    [ctx.user.id]
  )
  if (!rows.length) {
    ctx.status = 403
    ctx.body = { code: 403, message: '尚未加入家庭', data: null }
    return
  }
  ctx.member = rows[0]
  await next()
}

/** 家庭上下文（可选版）：查到就挂 ctx.member，查不到放行。用于未加入家庭也能访问、
 * 但加入后行为增强的接口（如菜谱列表的冰箱匹配）。 */
const familyOptional = async (ctx, next) => {
  const [rows] = await db.execute('SELECT id AS member_id, family_id, role FROM family_member WHERE user_id = ?', [
    ctx.user.id
  ])
  ctx.member = rows[0] || null
  await next()
}

module.exports = { authRequired, familyRequired, familyOptional }
