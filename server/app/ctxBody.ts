import type { newContext } from '../types/myKoa'

export const error = (err: { code: number; msg: string; data?: any } | Error, ctx: newContext) => {
  // errorHandler 捕获真实异常后会 emit('error', Error 实例)，此处仅记录日志，
  // 避免把 Error 对象误当业务对象解构出 undefined 再写入 ctx.status 导致崩溃
  if (err instanceof Error) {
    console.error('[app error]', err.message)
    return
  }
  const { code, msg, data = null } = err
  ctx.status = code
  ctx.body = { code, message: msg, data }
}

export const success = (message: string = 'ok', data: any = null) => {
  return { code: 0, message, data }
}
