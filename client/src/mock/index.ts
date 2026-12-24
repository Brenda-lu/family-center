export interface FridgeTag {
  id: number
  group: string
  name: string
}

export interface Dish {
  id: number
  name: string
  category: string
  minutes: number
  difficulty: '简单' | '中等' | '困难'
  ingredients: { name: string; amount: string }[]
  steps: string[]
  missing: string[]
}

export interface ShoppingItem {
  id: number
  name: string
  from: string
  owner: string
  done: boolean
  group: string
}

export interface ExpressRecord {
  id: number
  member: string
  time: string
  dateLabel: string
  code: string
  location: string
  carrier: string
  source: 'OCR' | '粘贴'
  ocrStatus: 'ok' | 'needs_review'
  taken: boolean
}

export interface FamilyEvent {
  id: number
  title: string
  date: string
  time?: string
  assignee?: string
  type: '聚餐' | '孩子' | '家务' | '医疗' | '出行' | '其他'
  creator: string
}

export const family = {
  name: '小卢家',
  memberCount: 3,
  createdAt: '2026-11',
  inviteCode: 'LUJIA-8842',
  me: { nickname: '美美', username: '美美同学', isAdmin: true },
  members: [
    { id: 1, name: '美美', joined: '创建者', isAdmin: true },
    { id: 2, name: '妈妈', joined: '11月加入', isAdmin: false },
    { id: 3, name: '爸爸', joined: '11月加入', isAdmin: false }
  ]
}

export const fridgeTags: FridgeTag[] = [
  { id: 1, group: '肉蛋', name: '鸡蛋 8 个' },
  { id: 2, group: '肉蛋', name: '五花肉 500g' },
  { id: 3, group: '肉蛋', name: '培根' },
  { id: 4, group: '蔬菜', name: '番茄 3 个' },
  { id: 5, group: '蔬菜', name: '小葱' },
  { id: 6, group: '蔬菜', name: '土豆 2 个' },
  { id: 7, group: '蔬菜', name: '青椒' },
  { id: 8, group: '调料干货', name: '生抽' },
  { id: 9, group: '调料干货', name: '老抽' },
  { id: 10, group: '调料干货', name: '料酒' },
  { id: 11, group: '调料干货', name: '盐' },
  { id: 12, group: '调料干货', name: '大米 5kg' }
]

export const dishes: Dish[] = [
  {
    id: 54,
    name: '番茄炒蛋',
    category: '家常菜',
    minutes: 15,
    difficulty: '简单',
    ingredients: [
      { name: '番茄', amount: '2 个' },
      { name: '鸡蛋', amount: '3 个' },
      { name: '小葱', amount: '1 根' },
      { name: '盐', amount: '适量' }
    ],
    steps: ['鸡蛋打散炒至凝固盛出', '番茄去皮炒出汁', '倒入鸡蛋翻炒均匀，加盐出锅'],
    missing: []
  },
  {
    id: 55,
    name: '红烧肉',
    category: '家常菜',
    minutes: 60,
    difficulty: '中等',
    ingredients: [
      { name: '五花肉', amount: '500g' },
      { name: '冰糖', amount: '20g' },
      { name: '八角', amount: '2 颗' },
      { name: '生抽', amount: '2 勺' },
      { name: '料酒', amount: '2 勺' }
    ],
    steps: [
      '五花肉切块冷水下锅，加料酒焯水 3 分钟',
      '小火煸炒出油，加冰糖炒糖色至枣红',
      '加热水没过肉，焖 40 分钟',
      '大火收汁'
    ],
    missing: ['冰糖', '八角']
  },
  {
    id: 53,
    name: '清炒西兰花',
    category: '素菜',
    minutes: 10,
    difficulty: '简单',
    ingredients: [
      { name: '西兰花', amount: '1 颗' },
      { name: '蒜', amount: '3 瓣' }
    ],
    steps: ['西兰花掰小朵焯水', '蒜末爆香快炒 2 分钟'],
    missing: ['西兰花', '蒜']
  },
  {
    id: 56,
    name: '可乐鸡翅',
    category: '家常菜',
    minutes: 30,
    difficulty: '简单',
    ingredients: [
      { name: '鸡翅中', amount: '8 个' },
      { name: '可乐', amount: '1 罐' },
      { name: '生抽', amount: '1 勺' }
    ],
    steps: ['鸡翅焯水划刀', '煎至两面金黄', '倒入可乐生抽焖 20 分钟收汁'],
    missing: ['鸡翅中', '可乐', '生姜']
  }
]

export function missingTagClass(count: number): string {
  if (count === 0) return 't-green'
  if (count <= 2) return 't-amber'
  return 't-red'
}

export const shoppingItems: ShoppingItem[] = [
  { id: 1, name: '五花肉 500g', from: '来自：红烧肉', owner: '妈妈', done: true, group: '肉蛋' },
  { id: 2, name: '鸡蛋 10 个', from: '手动添加', owner: '爸爸', done: true, group: '肉蛋' },
  { id: 3, name: '番茄 3 个', from: '手动添加', owner: '我', done: false, group: '蔬菜' },
  { id: 4, name: '冰糖、八角', from: '来自：红烧肉', owner: '爸爸', done: false, group: '调料干货' },
  { id: 5, name: '西兰花', from: '来自：清炒西兰花', owner: '我', done: false, group: '蔬菜' }
]

export const expressRecords: ExpressRecord[] = [
  {
    id: 301,
    member: '妈妈',
    time: '10:24',
    dateLabel: 'today',
    code: '8-3-1002',
    location: '菜鸟驿站 · 丰巢 3 号柜',
    carrier: '中通',
    source: 'OCR',
    ocrStatus: 'ok',
    taken: false
  },
  {
    id: 302,
    member: '我',
    time: '09:02',
    dateLabel: 'today',
    code: '6-2-3307',
    location: '妈妈驿站',
    carrier: '圆通',
    source: '粘贴',
    ocrStatus: 'needs_review',
    taken: false
  },
  {
    id: 300,
    member: '爸爸',
    time: '昨天 21:15',
    dateLabel: 'yesterday',
    code: '7-1-2210',
    location: '菜鸟驿站 · 2 层货架',
    carrier: '韵达',
    source: 'OCR',
    ocrStatus: 'ok',
    taken: true
  }
]

export const events: FamilyEvent[] = [
  { id: 1, title: '交兴趣班学费', date: '2026-12-11', assignee: '美美', type: '孩子', creator: '妈妈' },
  {
    id: 2,
    title: '周六全家聚餐',
    date: '2026-12-12',
    time: '18:00',
    assignee: undefined,
    type: '聚餐',
    creator: '妈妈'
  },
  { id: 3, title: '去外婆家', date: '2026-12-12', time: '上午', assignee: '爸爸', type: '出行', creator: '我' },
  { id: 4, title: '洗车', date: '2026-12-04', assignee: '爸爸', type: '家务', creator: '妈妈' },
  { id: 5, title: '牙医复诊', date: '2026-12-08', time: '10:00', assignee: '美美', type: '医疗', creator: '我' }
]

export const eventTypes = [
  {
    text: '聚餐',
    value: '聚餐'
  },
  {
    text: '孩子',
    value: '孩子'
  },
  {
    text: '家务',
    value: '家务'
  },
  {
    text: '医疗',
    value: '医疗'
  },
  {
    text: '出行',
    value: '出行'
  },
  {
    text: '其他',
    value: '其他'
  }
]

export function typeTagClass(type: FamilyEvent['type']): string {
  const map: Record<FamilyEvent['type'], string> = {
    聚餐: 'coral',
    孩子: 'amber',
    家务: 'teal',
    医疗: 'purple',
    出行: 'gray',
    其他: 'gray'
  }
  return map[type]
}
