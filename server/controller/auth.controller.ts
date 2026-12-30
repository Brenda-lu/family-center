/** 认证 controller：注册 / 登录 / 刷新令牌 / 当前用户。 */
import type { FamilyRow } from '../types/entities'
import type { newContext } from '../types/myKoa'
import type { UsersRow } from '../types/entities'
import FamilyService from '../service/family.service'
const { findByUsername, createUser } = require('../service/auth.service')

import { encrypt, compare } from '../utils/bcryptPass'
import { signToken } from '../utils/jwt'
import { success } from '../app/ctxBody'

class AuthController {
  // 注册
  async register(ctx: newContext) {
    const { username, password, inviteCode } = ctx.request.body

    // 校验用户名是否存在
    const hasUser = await findByUsername(username)
    if (hasUser.length > 0) {
      return ctx.app.emit('error', { code: 400, msg: '用户名已存在' }, ctx)
    }

    // 注册时带邀请码则直接加入对应家庭（注册页「凭邀请码加入」流程）
    let family: FamilyRow | null = null
    if (inviteCode) {
      family = await FamilyService.findByInviteCode(inviteCode)
      if (!family) {
        return ctx.app.emit('error', { code: 400, msg: '邀请码无效' }, ctx)
      }
    }

    const passwordHash = await encrypt(password)
    const createRes = await createUser(username, passwordHash)
    if (!createRes) {
      return ctx.app.emit('error', { code: 400, msg: '创建用户失败' }, ctx)
    }

    const userId = createRes.insertId // 获取用户id
    if (inviteCode && family) {
      await FamilyService.joinByCode(family.id, userId)
    } else {
      await FamilyService.createFamily(userId, `${username.trim()}的家`)
    }

    const userResult: UsersRow = { id: userId, username }
    ctx.body = success('注册成功', { ...userResult, token: signToken(userResult) })
  }

  // 登录
  async login(ctx: newContext) {
    const { username, password } = ctx.request.body

    // 用户不存在与密码错误的提示保持一致，避免账号枚举
    const user = await findByUsername(username)
    if (!user) {
      return ctx.app.emit('error', { code: 400, msg: '用户名或密码错误' }, ctx)
    }

    const passVerify = await compare(password, user.password)
    if (!passVerify) {
      return ctx.app.emit('error', { code: 400, msg: '用户名或密码错误' }, ctx)
    }

    const userResult: UsersRow = { id: user.id, username }
    ctx.body = success('登录成功', { ...userResult, token: signToken(userResult) })
  }

  // 获取用户的家庭信息
  async getFamilyById(ctx: newContext) {
    const { id } = ctx.query
    if (!id) {
      return ctx.app.emit('error', { code: 400, msg: '缺少必要参数：id' }, ctx)
    }

    // 通过userid获取当前用户的家庭组信息
    const family = await FamilyService.getFamilyInfoById(id)
    if (!family) {
      return ctx.app.emit('error', { code: 400, msg: '查询家庭成员失败' }, ctx)
    }

    ctx.body = success('查询家庭信息成功', family)
  }
}

module.exports = new AuthController()
