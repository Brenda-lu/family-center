/**
 * Koa Context 扩展声明：
 * - authRequired 校验通过后挂 ctx.user
 * - familyRequired / familyOptional 校验后挂 ctx.member（optional 未加入家庭时为 null）
 * - koa-multer 上传后挂 ctx.file
 */
import 'koa'

/** JWT 校验通过后的登录用户 */
export interface AuthUser {
  id: number
  username: string
}

/** 家庭上下文（family_member + users 联查结果） */
export interface FamilyMemberContext {
  member_id: number
  family_id: number
  role: 'admin' | 'member'
  nickname?: string
  username?: string
}

/** multer 上传的文件对象（只声明用到的字段） */
export interface UploadedFile {
  path: string
  mimetype: string
  originalname: string
  size: number
}

declare module 'koa' {
  interface DefaultContext {
    user?: AuthUser
    member?: FamilyMemberContext | null
    file?: UploadedFile
  }
}
