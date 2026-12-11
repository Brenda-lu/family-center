export interface Dish {
  id: number
  name: string
  category: string
  difficulty: '简单' | '中等' | '困难'
  minutes: number
  ingredients: { name: string; amount: string }[]
  steps: string[]
  status: '上架' | '下架'
}

export interface Family {
  id: number
  name: string
  creator: string
  members: number
  inviteCode: string
  shoppingItems: number
  createdAt: string
  status: '正常' | '已禁用'
}

export interface ExpressRecord {
  id: number
  family: string
  member: string
  source: 'OCR' | '粘贴'
  code: string
  location: string
  carrier: string
  status: '待取' | '已取' | '待核对'
  createdAt: string
  rawText: string
}

export interface OpLog {
  id: number
  time: string
  account: string
  module: string
  action: string
  ip: string
  cost: string
  result: '成功' | '失败' | '限流'
}

export const dishList: Dish[] = [
  { id: 56, name: '可乐鸡翅', category: '家常菜', difficulty: '简单', minutes: 30, status: '上架', ingredients: [{ name: '鸡翅中', amount: '8 个' }, { name: '可乐', amount: '1 罐' }], steps: ['鸡翅焯水', '煎至金黄', '倒入可乐焖煮 20 分钟'] },
  { id: 55, name: '红烧肉', category: '家常菜', difficulty: '中等', minutes: 60, status: '上架', ingredients: [{ name: '五花肉', amount: '500g' }, { name: '冰糖', amount: '20g' }, { name: '八角', amount: '2 颗' }], steps: ['切块焯水', '煸炒出油炒糖色', '加料酒生抽焖 40 分钟', '大火收汁'] },
  { id: 54, name: '番茄炒蛋', category: '家常菜', difficulty: '简单', minutes: 15, status: '上架', ingredients: [{ name: '番茄', amount: '2 个' }, { name: '鸡蛋', amount: '3 个' }], steps: ['鸡蛋打散炒至凝固盛出', '番茄炒出汁', '混合翻炒均匀'] },
  { id: 53, name: '清炒西兰花', category: '素菜', difficulty: '简单', minutes: 10, status: '上架', ingredients: [{ name: '西兰花', amount: '1 颗' }, { name: '蒜', amount: '3 瓣' }], steps: ['西兰花掰小朵焯水', '蒜末爆香快炒 2 分钟'] },
  { id: 52, name: '土豆炖牛腩', category: '荤菜', difficulty: '中等', minutes: 90, status: '下架', ingredients: [{ name: '牛腩', amount: '500g' }, { name: '土豆', amount: '2 个' }], steps: ['牛腩焯水', '炖 60 分钟', '加土豆再炖 20 分钟'] },
  { id: 51, name: '蒜蓉空心菜', category: '素菜', difficulty: '简单', minutes: 8, status: '上架', ingredients: [{ name: '空心菜', amount: '400g' }, { name: '蒜', amount: '5 瓣' }], steps: ['大火快炒', '蒜蓉最后放'] }
]

export const familyList: Family[] = [
  { id: 12, name: '小卢家', creator: '美美', members: 3, inviteCode: 'LUJIA-8842', shoppingItems: 6, createdAt: '2026-11-28', status: '正常' },
  { id: 15, name: '幸福里 302', creator: '王芳', members: 4, inviteCode: 'XFL-2210', shoppingItems: 12, createdAt: '2026-11-30', status: '正常' },
  { id: 18, name: '老陈家', creator: '陈建国', members: 2, inviteCode: 'LCJ-7033', shoppingItems: 3, createdAt: '2026-12-02', status: '正常' },
  { id: 21, name: '三口之家', creator: '李静', members: 3, inviteCode: 'SK-5568', shoppingItems: 8, createdAt: '2026-12-08', status: '已禁用' }
]

export const expressRecords: ExpressRecord[] = [
  { id: 301, family: '小卢家', member: '妈妈', source: 'OCR', code: '8-3-1002', location: '菜鸟驿站 · 丰巢 3 号柜', carrier: '中通', status: '待取', createdAt: '2026-12-11 10:24', rawText: '【中通快递】您的快递已到菜鸟驿站，取件码 8-3-1002，丰巢 3 号柜，请及时领取。' },
  { id: 302, family: '小卢家', member: '美美', source: '粘贴', code: '6-2-3307', location: '妈妈驿站', carrier: '圆通', status: '待核对', createdAt: '2026-12-11 09:02', rawText: '【圆通速递】包裹已存放妈妈驿站，凭 6-2-3307 取件。' },
  { id: 300, family: '幸福里 302', member: '王芳', source: 'OCR', code: '7-1-2210', location: '菜鸟驿站 · 2 层货架', carrier: '韵达', status: '已取', createdAt: '2026-12-10 18:40', rawText: '【韵达快递】已到达菜鸟驿站，取件码 7-1-2210。' },
  { id: 299, family: '老陈家', member: '陈建国', source: 'OCR', code: '3-4-8891', location: '快递柜 · 12 号柜', carrier: '京东', status: '已取', createdAt: '2026-12-10 12:11', rawText: '【京东快递】您的包裹已存入 12 号柜，取件码 3-4-8891。' }
]

export const opLogs: OpLog[] = [
  { id: 1, time: '2026-12-11 09:52:14', account: 'admin', module: '菜谱管理', action: '下架菜谱 #52（土豆炖牛腩）', ip: '192.168.1.8', cost: '42ms', result: '成功' },
  { id: 2, time: '2026-12-11 09:31:02', account: 'admin', module: '家庭管理', action: '重置邀请码（家庭 #12）', ip: '192.168.1.8', cost: '38ms', result: '成功' },
  { id: 3, time: '2026-12-11 08:47:55', account: 'admin', module: '登录', action: '密码登录成功', ip: '192.168.1.8', cost: '215ms', result: '成功' },
  { id: 4, time: '2026-12-10 18:22:40', account: 'admin', module: '登录', action: '密码登录失败（密码错误 × 3）', ip: '58.20.44.17', cost: '—', result: '失败' },
  { id: 5, time: '2026-12-10 18:21:12', account: '—', module: '登录', action: '触发限流：5 次失败后锁定 15 分钟', ip: '58.20.44.17', cost: '—', result: '限流' },
  { id: 6, time: '2026-12-10 21:04:30', account: 'admin', module: '菜谱管理', action: '新增菜谱「可乐鸡翅」（2 用料 3 步骤）', ip: '192.168.1.8', cost: '66ms', result: '成功' }
]

export const dashboard = {
  metrics: [
    { label: '注册用户', value: 128, delta: '本周 +6', type: 'up' as const },
    { label: '家庭数', value: 42, delta: '本周 +2', type: 'up' as const },
    { label: '菜谱库', value: 56, delta: '上周 +4', type: 'flat' as const },
    { label: '今日快递录入', value: 23, delta: 'OCR 15 / 粘贴 8', type: 'flat' as const }
  ],
  weekBars: [
    { date: '12-05', value: 11 },
    { date: '12-06', value: 15 },
    { date: '12-07', value: 9 },
    { date: '12-08', value: 18 },
    { date: '12-09', value: 14 },
    { date: '12-10', value: 20 },
    { date: '12-11', value: 16 }
  ]
}
