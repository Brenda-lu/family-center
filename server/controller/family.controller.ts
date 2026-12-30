/** 家庭 controller。 */
import type { Context } from 'koa'
import familyService from '../service/family.service'
import { mysqlErrorCode } from '../utils/httpError'

class FamilyController {
  /** 创建家庭（成为管理员） */
  async create(ctx: Context): Promise<void> {
    const { name } = (ctx.request.body as Record<string, string>) || {}
    if (!name || !name.trim()) {
      ctx.status = 400
      ctx.body = { code: 400, message: '请填写家庭名称', data: null }
      return
    }
    try {
      const family = await familyService.createFamily(ctx.user!.id, name.trim())
      ctx.body = { code: 0, message: 'ok', data: family }
    } catch (err) {
      if (mysqlErrorCode(err) === 'ER_DUP_ENTRY') {
        ctx.status = 400
        ctx.body = { code: 400, message: '你已加入家庭，无需重复创建', data: null }
        return
      }
      throw err
    }
  }

  /** 凭邀请码加入 */
  // async join(ctx: Context): Promise<void> {
  // 	const { inviteCode } = (ctx.request.body as Record<string, string>) || {}
  // 	if (!inviteCode || inviteCode.trim().length !== 6) {
  // 		ctx.status = 400
  // 		ctx.body = { code: 400, message: '邀请码为 6 位', data: null }
  // 		return
  // 	}
  // 	const family = await familyService.joinByCode(ctx.user!.id, inviteCode.trim().toUpperCase())
  // 	ctx.body = { code: 0, message: 'ok', data: family }
  // }

  // /** 家庭信息 + 成员列表 */
  // async info(ctx: Context): Promise<void> {
  // 	const info = await familyService.getInfo(ctx.member!.family_id)
  // 	ctx.body = { code: 0, message: 'ok', data: info }
  // }

  // /** 重置邀请码（仅 admin） */
  // async resetInviteCode(ctx: Context): Promise<void> {
  // 	const code = await familyService.resetInviteCode(ctx.member!.family_id, ctx.member!.role)
  // 	ctx.body = { code: 0, message: 'ok', data: { inviteCode: code } }
  // }
}

export default new FamilyController()
