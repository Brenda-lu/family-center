/** 认证 controller：注册 / 登录 / 刷新令牌 / 当前用户。 */
const authService = require('../service/auth.service')
const familyService = require('../service/family.service')
const { encrypt } = require('../utils/bcryptPass')

class AuthController {
  async register(ctx) {
    const { username, password, nickname, inviteCode } = ctx.request.body || {}

    let code = 400,
      message
    if (!username || !password) {
      ctx.status = 400
      ctx.body = { code: 400, message: '用户名和密码不能为空', data: null }
      return
    }

    if (username.length < 3 || username.length > 20) {
      ctx.status = 400
      ctx.body = { code: 400, message: '用户名需 3-20 位字符', data: null }
      return
    }

    if (password.length < 8) {
      ctx.status = 400
      ctx.body = { code: 400, message: '密码至少 8 位', data: null }
      return
    }

    if (await authService.findByUsername(username)) {
      ctx.status = 400
      ctx.body = { code: 400, message: '用户名已存在', data: null }
      return
    }

    const passwordHash = await encrypt(password)
    const userId = await authService.createUser(username, nickname, passwordHash)

    // 注册时带邀请码则直接加入对应家庭（注册页「凭邀请码加入」流程）
    let family = null
    if (inviteCode) {
      family = await familyService.joinByCode(userId, inviteCode)
    }

    const user = { id: userId, username, nickname: nickname || username }
    ctx.body = { code: 0, message: 'ok', data: { user, ...authService.issueTokens(user), family } }
  }

  async login(ctx) {
    const { username, password } = ctx.request.body || {}
    if (!username || !password) {
      ctx.status = 400
      ctx.body = { code: 400, message: '用户名和密码不能为空', data: null }
      return
    }
    const user = await authService.findByUsername(username)
    // 用户不存在与密码错误的提示保持一致，避免账号枚举
    if (!user || !(await authService.verifyPassword(password, user.password))) {
      ctx.status = 400
      ctx.body = { code: 400, message: '用户名或密码错误', data: null }
      return
    }
    const safeUser = { id: user.id, username: user.username, nickname: user.nickname }
    ctx.body = { code: 0, message: 'ok', data: { user: safeUser, ...authService.issueTokens(safeUser) } }
  }

  async refresh(ctx) {
    const { refreshToken } = ctx.request.body || {}
    if (!refreshToken) {
      ctx.status = 400
      ctx.body = { code: 400, message: '缺少 refreshToken', data: null }
      return
    }
    try {
      const { verifyToken } = require('../utils/jwt')
      const payload = verifyToken(refreshToken)
      if (payload.type !== 'refresh') {
        throw new Error('not refresh token')
      }
      const user = await authService.findById(payload.userId)
      if (!user) throw new Error('user gone')
      ctx.body = { code: 0, message: 'ok', data: authService.issueTokens(user) }
    } catch {
      ctx.status = 401
      ctx.body = { code: 401, message: '刷新令牌无效或已过期', data: null }
    }
  }

  /** 当前登录用户 + 家庭信息（客户端启动恢复会话用） */
  async me(ctx) {
    const user = await authService.findById(ctx.user.id)
    const family = await familyService.getMembership(ctx.user.id)
    ctx.body = { code: 0, message: 'ok', data: { user, family } }
  }
}

module.exports = new AuthController()
