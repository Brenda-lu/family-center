/** 快递路由：/api/express 前缀（均需已加入家庭）。 */
const Router = require('koa-router')
const multer = require('koa-multer')
const path = require('path')
const { authRequired, familyRequired } = require('../middleware/auth.middleware')
const expressController = require('../controller/express.controller')

// 截图上传：存到 server/uploads/，保留原图供核对（5MB 上限，仅图片）
const upload = multer({
  dest: path.resolve(__dirname, '../uploads'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /image\//.test(file.mimetype))
})

const router = new Router({ prefix: '/api/express' })

router.get('/', authRequired, familyRequired, expressController.list)
// 粘贴短信解析（候选，不落库）
router.post('/parse', authRequired, familyRequired, expressController.parse)
// 截图 OCR 识别（候选，不落库）
router.post('/ocr', authRequired, familyRequired, upload.single('file'), expressController.ocr)
// 确认入库（批量）
router.post('/', authRequired, familyRequired, expressController.confirm)
// 标记已取
router.put('/:id/taken', authRequired, familyRequired, expressController.markTaken)

module.exports = router
