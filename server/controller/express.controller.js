/** 快递 controller：列表、粘贴解析、OCR 识别、确认入库、标记已取。 */
const fs = require('fs')
const path = require('path')
const expressService = require('../service/express.service')
const { parseImageParcels } = require('../utils/parser')
const { recognizeImage } = require('../utils/ocr')

class ExpressController {
  /** GET /api/express?taken=0|1 */
  async list(ctx) {
    const taken = ctx.query.taken === '1' || ctx.query.taken === 'true'
    const data = await expressService.list(ctx.member.family_id, taken)
    ctx.body = { code: 0, message: 'ok', data }
  }

  /** POST /api/express/parse { text } — 粘贴短信解析，返回候选不落库 */
  async parse(ctx) {
    const { text } = ctx.request.body || {}
    if (!text || !String(text).trim()) {
      ctx.status = 400
      ctx.body = { code: 400, message: '请粘贴快递短信内容', data: null }
      return
    }
    const candidate = expressService.parseText(String(text))
    ctx.body = { code: 0, message: 'ok', data: { candidates: [candidate], rawText: String(text) } }
  }

  /** POST /api/express/ocr (multipart: file) — 截图识别，返回候选不落库。
   * OCR 失败时降级返回一条空白待核对候选，客户端仍可手动补充。 */
  async ocr(ctx) {
    const file = (ctx.request && ctx.request.file) || ctx.file || (ctx.req && ctx.req.file)
    if (!file) {
      ctx.status = 400
      ctx.body = { code: 400, message: '请上传快递截图', data: null }
      return
    }
    const imagePath = file.path
    try {
      const text = await recognizeImage(imagePath)
      const candidates = parseImageParcels(text).map((c) => ({ ...c, carrier: detectCarrier(text), source: 'ocr' }))
      ctx.body = { code: 0, message: 'ok', data: { candidates, rawText: text, imagePath } }
    } catch (err) {
      console.error('OCR 识别失败：', err.message)
      ctx.body = {
        code: 0,
        message: '识别失败，请手动补充',
        data: { candidates: [{ code: '', location: '', ocrStatus: 'needs_review', carrier: '', source: 'ocr' }], rawText: '', imagePath }
      }
    }
  }

  /** POST /api/express { records: [{ code, location?, carrier?, source?, status?, rawText?, imagePath? }] } — 确认入库 */
  async confirm(ctx) {
    const { records } = ctx.request.body || {}
    if (!Array.isArray(records) || !records.length) {
      ctx.status = 400
      ctx.body = { code: 400, message: '没有要入库的记录', data: null }
      return
    }
    const ids = await expressService.confirm(ctx.member.family_id, ctx.user.id, records)
    ctx.body = { code: 0, message: 'ok', data: { ids } }
  }

  /** PUT /api/express/:id/taken — 左滑标记已取 */
  async markTaken(ctx) {
    await expressService.markTaken(ctx.member.family_id, Number(ctx.params.id))
    ctx.body = { code: 0, message: 'ok', data: null }
  }
}

function detectCarrier(text) {
  const carriers = ['顺丰', '中通', '圆通', '申通', '韵达', '邮政', 'EMS', '京东', '极兔', '丹鸟', '菜鸟']
  for (const c of carriers) {
    if (text.toUpperCase().includes(c.toUpperCase())) return c
  }
  return ''
}

module.exports = new ExpressController()
