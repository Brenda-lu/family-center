/** 快递文本解析引擎：从「全家快递」项目移植，纯正则实现，无第三方依赖。
 * parseParcelText  解析单条短信文本 → { code, location, ocrStatus }
 * parseImageParcels 解析整屏 OCR 文本（可能含多个取件码）→ 候选数组
 */
const CODE_LABEL =
  /(?:取件密码|取件凭证|取货密码|取货凭证|取件码|取货码|提货码|自提码|领取码|凭证码|提取码|提货密码|pickup\s*code)\s*(?:为|是|力|[:：])?\s*([A-Z0-9][A-Z0-9-]{3,11})/iu
// OCR 截图里常有多个包裹。每个匹配都绑定标签，避免订单数字和更长的运单号被误认成取件码。
// Tesseract 偶尔会把小字号的「件」读成 f。
const IMAGE_CODE_LABEL =
  /(?:取件密码|取件凭证|取货密码|取货凭证|取件码|取[fF]码|取货码|提货码|自提码|领取码|凭证码|提取码|提货密码|pickupcode)\s*(?:为|是|力|[:：=])?\s*([A-Z0-9][A-Z0-9-]{3,11})(?![A-Z0-9-])/giu
const LOCKER_CODE = /\d{1,3}号柜\s*[,，:：-]?\s*(\d{4,10})/u
const LOCATION_VERB = /(?:已到达|已到|送至|投递至|投至|放至|放在|存放于|存入|位于|请到|请至|到达|到了|到|在)/gu
const LOCATION_END = /(?:快递柜|驿站|代收点|自提点|服务站|收发室|前台)/u
const STATION_END = /(?:快递柜|驿站|代收点|自提点|服务站|收发室|前台|超市)$/u

export interface ParcelCandidate {
  code: string
  location: string
  ocrStatus: 'ok' | 'needs_review'
}

function afterLastLocationVerb(value: string): string {
  let end = 0
  for (const match of value.matchAll(LOCATION_VERB)) {
    end = match.index + match[0].length
  }
  return value.slice(end).trim()
}

function cleanLocation(value: string): string {
  return value
    .replace(/^[\s:：,，.。;；!！【】[\]()（）-]+/u, '')
    .replace(/[\s:：,，.。;；!！【】[\]()（）-]+$/u, '')
    .trim()
}

function findLockerLocation(text: string): string {
  const lockers = [...text.matchAll(/\d{1,3}号柜/gu)]
  for (const locker of lockers) {
    const left = text.slice(Math.max(0, locker.index - 60), locker.index)
    const segment = left.split(/[，,。；;！!\n【】]/u).at(-1) ?? ''
    const location = cleanLocation(afterLastLocationVerb(segment) + locker[0])
    if (location.length > 0 && location.length <= 80) return location
  }
  return ''
}

function findOtherLocation(text: string): string {
  const phrase =
    /(?:已到达|已到|送至|投递至|投至|放至|放在|存放于|存入|位于|请到|请至|到达|到了|到|在)([^，,。；;！!\n]{2,80})/gu
  for (const match of text.matchAll(phrase)) {
    const value = match[1]
    const end = LOCATION_END.exec(value)
    if (!end) continue
    const location = cleanLocation(value.slice(0, end.index + end[0].length))
    if (location && location.length <= 80) return location
  }
  return ''
}

export function parseParcelText(rawText: string): ParcelCandidate {
  // NFKC 与去空白覆盖全角短信字符和 OCR 在汉字之间频繁插入的空格，且不改动保存的原文
  const text = rawText.normalize('NFKC').replace(/[\s\u200B-\u200D\uFEFF]+/gu, '')
  const labeledCode = CODE_LABEL.exec(text)
  const lockerCode = LOCKER_CODE.exec(text)
  const code = (labeledCode?.[1] ?? lockerCode?.[1] ?? '').toUpperCase()
  const location = findLockerLocation(text) || findOtherLocation(text)
  return {
    location,
    code,
    ocrStatus: location && code ? 'ok' : 'needs_review'
  }
}

function stationHeading(line: string): string {
  const candidate = line.replace(/导航$/u, '').replace(/^[^\p{Script=Han}]+/u, '')
  if (candidate.length < 2 || candidate.length > 30 || !STATION_END.test(candidate)) return ''
  // 标题下方一行街道地址可能重复驿站名称
  if (candidate.includes('街道') || candidate.includes('路')) return ''
  return candidate
}

export function parseImageParcels(rawText: string): ParcelCandidate[] {
  // OCR 输出从上往下读。驿站标题对其后的取件码行生效，直到下一个驿站；一张截图可产生多条记录。
  const lines = rawText
    .normalize('NFKC')
    .split(/\r?\n/u)
    .map((line) => line.replace(/[\s\u200B-\u200D\uFEFF]+/gu, ''))
  const found: ParcelCandidate[] = []
  const seenCodes = new Set<string>()
  let station = ''
  let awaitingAddress = false

  for (const line of lines) {
    if (!line) continue
    const heading = stationHeading(line)
    if (heading) {
      if (!station || !heading.includes(station)) station = heading
      awaitingAddress = true
      continue
    }
    if (line === '导航') continue
    if (awaitingAddress) {
      // 「水清木华」这类短名有用；更长的 OCR 地址行通常是噪声，不应并入取件位置
      if (/^[\p{Script=Han}]{2,8}$/u.test(line) && !/(?:街道|大道|公路)/u.test(line) && !station.includes(line)) {
        station += ` · ${line}`
      }
      awaitingAddress = false
    }

    for (const match of line.matchAll(IMAGE_CODE_LABEL)) {
      const code = match[1].toUpperCase()
      if (seenCodes.has(code)) continue
      seenCodes.add(code)
      const location = station || parseParcelText(rawText).location
      found.push({ location, code, ocrStatus: location ? 'ok' : 'needs_review' })
    }
  }

  // 即使没有带标签的取件码存活，也保留可编辑的记录
  return found.length ? found : [parseParcelText(rawText)]
}
