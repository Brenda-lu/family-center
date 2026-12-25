/** OCR 工具模块：tesseract.js 识别图片文本。
 * worker 首次调用时惰性创建并复用（创建 + 加载 chi_sim 语言包约需数秒~数十秒），
 * 语言包缓存在 tessdata 目录，首次需要联网下载，之后离线可用。
 */
let workerPromise = null

async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = require('tesseract.js')
      // chi_sim：简体中文模型；识别中文快递截图用
      return createWorker('chi_sim')
    })().catch((err) => {
      // 创建失败（如语言包下载失败、依赖未装）时重置，下次调用重试而不是永远复用失败的 promise
      workerPromise = null
      throw err
    })
  }
  return workerPromise
}

/** 识别图片文件 → 文本。失败时抛出异常，由调用方降级为「手动补充」。 */
async function recognizeImage(imagePath) {
  const worker = await getWorker()
  const { data } = await worker.recognize(imagePath)
  return data.text || ''
}

module.exports = { recognizeImage }
