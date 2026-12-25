/** 迁移脚本：读取 schema.sql 逐条执行（CREATE TABLE IF NOT EXISTS，可重复执行），
 * 然后写入种子数据（全局菜谱库，对齐 client mock）。*/
const fs = require('fs')
const path = require('path')
const db = require('../app/db')

const schema = fs.readFileSync(path.resolve(__dirname, './schema.sql'), 'utf-8')

// 按 "; " 拆分语句，过滤注释行与空语句
const statements = schema
  .split(/;\s*\n/)
  .map((s) =>
    s
      .split('\n')
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .trim()
  )
  .filter(Boolean)

/** 种子菜谱：与 client/src/mock 保持一致，便于联调对照 */
const seedDishes = [
  {
    name: '番茄炒蛋',
    category: '家常菜',
    minutes: 15,
    difficulty: '简单',
    steps: ['鸡蛋打散炒至凝固盛出', '番茄去皮炒出汁', '倒入鸡蛋翻炒均匀，加盐出锅'],
    ingredients: [
      { name: '番茄', amount: '2 个' },
      { name: '鸡蛋', amount: '3 个' },
      { name: '小葱', amount: '1 根' },
      { name: '盐', amount: '适量' }
    ]
  },
  {
    name: '红烧肉',
    category: '家常菜',
    minutes: 60,
    difficulty: '中等',
    steps: ['五花肉切块冷水下锅，加料酒焯水 3 分钟', '小火煸炒出油，加冰糖炒糖色至枣红', '加热水没过肉，焖 40 分钟', '大火收汁'],
    ingredients: [
      { name: '五花肉', amount: '500g' },
      { name: '冰糖', amount: '20g' },
      { name: '八角', amount: '2 颗' },
      { name: '生抽', amount: '2 勺' },
      { name: '料酒', amount: '2 勺' }
    ]
  },
  {
    name: '清炒西兰花',
    category: '素菜',
    minutes: 10,
    difficulty: '简单',
    steps: ['西兰花掰小朵焯水', '蒜末爆香快炒 2 分钟'],
    ingredients: [
      { name: '西兰花', amount: '1 颗' },
      { name: '蒜', amount: '3 瓣' }
    ]
  },
  {
    name: '可乐鸡翅',
    category: '家常菜',
    minutes: 30,
    difficulty: '简单',
    steps: ['鸡翅焯水划刀', '煎至两面金黄', '倒入可乐生抽焖 20 分钟收汁'],
    ingredients: [
      { name: '鸡翅中', amount: '8 个' },
      { name: '可乐', amount: '1 罐' },
      { name: '生抽', amount: '1 勺' },
      { name: '生姜', amount: '3 片' }
    ]
  }
]

async function migrate() {
  console.log(`共 ${statements.length} 条 DDL 语句`)
  for (const sql of statements) {
    await db.query(sql)
  }
  console.log('建表完成')

  const [exist] = await db.query('SELECT COUNT(*) AS c FROM dish')
  if (exist[0].c > 0) {
    console.log(`菜谱已有 ${exist[0].c} 条，跳过种子数据`)
  } else {
    for (const dish of seedDishes) {
      const [result] = await db.execute(
        'INSERT INTO dish (name, category, minutes, difficulty, steps) VALUES (?,?,?,?,?)',
        [dish.name, dish.category, dish.minutes, dish.difficulty, JSON.stringify(dish.steps)]
      )
      for (const ing of dish.ingredients) {
        await db.execute('INSERT INTO dish_ingredient (dish_id, name, amount) VALUES (?,?,?)', [
          result.insertId,
          ing.name,
          ing.amount
        ])
      }
    }
    console.log(`种子菜谱 ${seedDishes.length} 条写入完成`)
  }
  process.exit(0)
}

migrate().catch((err) => {
  console.error('迁移失败：', err.message)
  process.exit(1)
})
