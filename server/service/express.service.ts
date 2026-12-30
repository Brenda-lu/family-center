/** 快递 service：列表、粘贴解析、确认入库、标记已取。解析引擎在 utils/parser.ts。 */
import { query, insert, run } from '../app/db'
import { HttpError } from '../utils/httpError'
import { parseParcelText, type ParcelCandidate } from '../utils/parser'
import type { ExpressRecordRow } from '../types/entities'

export interface ExpressListRow {
  id: number
  code: string
  location: string
  carrier: string
  member: string
  source: string
  status: string
  imagePath: string | null
  taken: boolean
  takenAt: string | null
  createdAt: string | undefined
}

/** 从文本中识别快递公司 */
export function detectCarrier(text: string): string {
  const carriers = ['顺丰', '中通', '圆通', '申通', '韵达', '邮政', 'EMS', '京东', '极兔', '丹鸟', '菜鸟']
  for (const c of carriers) {
    if (text.toUpperCase().includes(c.toUpperCase())) return c
  }
  return ''
}

class ExpressService {
  /** GET /?taken=0|1：0 待取（默认），1 已取。返回录入人昵称与原始时间。 */
  async list(familyId: number, taken: boolean): Promise<ExpressListRow[]> {
    const rows = await query<ExpressRecordRow & { member: string }>(
      `SELECT e.id, e.code, e.location, e.carrier, e.source, e.status, e.image_path,
              e.taken, e.taken_at, e.created_at, a.nickname AS member
       FROM express_record e JOIN users a ON a.id = e.creator_id
       WHERE e.family_id = ? AND e.taken = ?
       ORDER BY e.created_at DESC LIMIT 100`,
      [familyId, taken ? 1 : 0]
    )
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      location: r.location,
      carrier: r.carrier,
      member: r.member,
      source: r.source === 'ocr' ? 'OCR' : '粘贴',
      status: r.status,
      imagePath: r.image_path,
      taken: !!r.taken,
      takenAt: r.taken_at,
      createdAt: r.created_at
    }))
  }

  /** 粘贴短信 → 解析候选（不落库，客户端确认后才入库）。 */
  parseText(text: string): ParcelCandidate & { carrier: string; source: 'paste' } {
    const parsed = parseParcelText(text)
    return { ...parsed, carrier: detectCarrier(text), source: 'paste' }
  }

  /** 确认入库（批量）。候选由客户端确认/修正过，status 以客户端提交为准。 */
  async confirm(familyId: number, userId: number, records: Record<string, unknown>[]): Promise<number[]> {
    const ids: number[] = []
    for (const r of records) {
      if (!r.code) continue
      const id = await insert(
        `INSERT INTO express_record (family_id, creator_id, code, location, carrier, source, status, raw_text, image_path)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        [
          familyId,
          userId,
          String(r.code).toUpperCase(),
          (r.location as string) || '',
          (r.carrier as string) || '',
          r.source === 'ocr' ? 'ocr' : 'paste',
          r.status === 'needs_review' ? 'needs_review' : 'ok',
          (r.rawText as string) || null,
          (r.imagePath as string) || null
        ]
      )
      ids.push(id)
    }
    return ids
  }

  /** 标记已取。needs_review 的记录必须先修正 status 才允许标记（避免识别错码白跑一趟）。 */
  async markTaken(familyId: number, id: number): Promise<boolean> {
    const rows = await query<Pick<ExpressRecordRow, 'status'>>(
      'SELECT status FROM express_record WHERE id = ? AND family_id = ?',
      [id, familyId]
    )
    if (!rows.length) {
      throw new HttpError(404, '快递记录不存在')
    }
    if (rows[0].status === 'needs_review') {
      throw new HttpError(400, '取件码待核对，确认后再标记已取')
    }
    await run('UPDATE express_record SET taken = 1, taken_at = NOW() WHERE id = ?', [id])
    return true
  }
}

export default new ExpressService()
