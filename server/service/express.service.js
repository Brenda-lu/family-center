/** 快递 service：列表、粘贴解析、确认入库、标记已取。解析引擎在 utils/parser.js。 */
const db = require('../app/db')
const { parseParcelText } = require('../utils/parser')

class ExpressService {
  /** GET /?taken=0|1：0 待取（默认），1 已取。返回录入人昵称与原始时间。 */
  async list(familyId, taken) {
    const [rows] = await db.execute(
      `SELECT e.id, e.code, e.location, e.carrier, e.source, e.status, e.image_path,
              e.taken, e.taken_at, e.created_at, a.nickname AS member
       FROM express_record e JOIN client_account a ON a.id = e.creator_id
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
  parseText(text) {
    const parsed = parseParcelText(text)
    return { ...parsed, carrier: detectCarrier(text), source: 'paste' }
  }

  /** 确认入库（批量）。候选由客户端确认/修正过，status 以客户端提交为准。 */
  async confirm(familyId, userId, records) {
    const ids = []
    for (const r of records) {
      if (!r.code) continue
      const [result] = await db.execute(
        `INSERT INTO express_record (family_id, creator_id, code, location, carrier, source, status, raw_text, image_path)
         VALUES (?,?,?,?,?,?,?,?,?)`,
        [
          familyId,
          userId,
          String(r.code).toUpperCase(),
          r.location || '',
          r.carrier || '',
          r.source === 'ocr' ? 'ocr' : 'paste',
          r.status === 'needs_review' ? 'needs_review' : 'ok',
          r.rawText || null,
          r.imagePath || null
        ]
      )
      ids.push(result.insertId)
    }
    return ids
  }

  /** 标记已取。needs_review 的记录必须先修正 status 才允许标记（避免识别错码白跑一趟）。 */
  async markTaken(familyId, id) {
    const [rows] = await db.execute('SELECT status FROM express_record WHERE id = ? AND family_id = ?', [id, familyId])
    if (!rows.length) {
      const err = new Error('快递记录不存在')
      err.code = 404
      throw err
    }
    if (rows[0].status === 'needs_review') {
      const err = new Error('取件码待核对，确认后再标记已取')
      err.code = 400
      throw err
    }
    await db.execute('UPDATE express_record SET taken = 1, taken_at = NOW() WHERE id = ?', [id])
    return true
  }
}

/** 从文本中识别快递公司 */
function detectCarrier(text) {
  const carriers = ['顺丰', '中通', '圆通', '申通', '韵达', '邮政', 'EMS', '京东', '极兔', '丹鸟', '菜鸟']
  for (const c of carriers) {
    if (text.toUpperCase().includes(c.toUpperCase())) return c
  }
  return ''
}

module.exports = new ExpressService()
