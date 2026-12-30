/** 快递路由：/api/express 前缀（均需已加入家庭）。 */
import Router from 'koa-router'
import multer from 'koa-multer'
import fs from 'fs'
import path from 'path'
// import { authRequired, familyRequired } from '../middleware/auth.middleware'
// import expressController from '../controller/express.controller'

// 截图上传：存到 server/uploads/，保留原图供核对（5MB 上限，仅图片）
// 兼容 tsx 源码运行（router/../uploads）与 dist 产物运行（回退到源码目录 uploads）
function resolveUploadsDir(): string {
  const fromHere = path.resolve(__dirname, '../uploads')
  if (fs.existsSync(path.dirname(fromHere)) && !fromHere.includes(`${path.sep}dist${path.sep}`)) return fromHere
  return path.resolve(__dirname, '../../uploads')
}

const upload = multer({
  dest: resolveUploadsDir(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /image\//.test(file.mimetype))
})

const router = new Router({ prefix: '/api/express' })

// router.get('/', authRequired, familyRequired, expressController.list.bind(expressController))
// // 粘贴短信解析（候选，不落库）
// router.post('/parse', authRequired, familyRequired, expressController.parse.bind(expressController))
// // 截图 OCR 识别（候选，不落库）
// router.post('/ocr', authRequired, familyRequired, upload.single('file'), expressController.ocr.bind(expressController))
// // 确认入库（批量）
// router.post('/', authRequired, familyRequired, expressController.confirm.bind(expressController))
// // 标记已取
// router.put('/:id/taken', authRequired, familyRequired, expressController.markTaken.bind(expressController))

export default router
