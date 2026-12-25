/** 冒烟测试：从注册到首页聚合的完整链路，全部走真实 HTTP。
 * 前置：数据库已迁移（node database/run-migrate.js），服务已启动。
 * 运行：node scripts/smoke-test.js [baseUrl]，默认 http://localhost:5009
 */
const BASE = process.argv[2] || 'http://localhost:5009'

let passed = 0
let failed = 0

/** 记录结果并断言 */
function check(name, condition, detail) {
  if (condition) {
    passed++
    console.log(`  ✅ ${name}`)
  } else {
    failed++
    console.log(`  ❌ ${name} ${detail !== undefined ? '→ ' + JSON.stringify(detail) : ''}`)
  }
}

async function api(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  let json = null
  try {
    json = await res.json()
  } catch {}
  return { status: res.status, json }
}

async function main() {
  const stamp = Date.now().toString().slice(-6)

  console.log('== 1. 注册两个账号 ==')
  const reg1 = await api('POST', '/api/auth/register', {
    username: `smoke_a_${stamp}`,
    password: 'smoke12345',
    nickname: '测试甲'
  })
  check('注册甲 201/200', reg1.status === 200 && reg1.json.code === 0, reg1.json)
  const tokenA = reg1.json?.data?.token
  const refreshA = reg1.json?.data?.refreshToken

  const regBad = await api('POST', '/api/auth/register', { username: `x${stamp}`, password: 'short' })
  check('弱密码被拒 400', regBad.status === 400, regBad.json)
  const regDup = await api('POST', '/api/auth/register', { username: `smoke_a_${stamp}`, password: 'smoke12345' })
  check('重名被拒 400', regDup.status === 400, regDup.json)

  const reg2 = await api('POST', '/api/auth/register', {
    username: `smoke_b_${stamp}`,
    password: 'smoke12345',
    nickname: '测试乙'
  })
  const tokenB = reg2.json?.data?.token

  console.log('== 2. 登录 / 刷新 / me ==')
  const login = await api('POST', '/api/auth/login', { username: `smoke_a_${stamp}`, password: 'smoke12345' })
  check('登录成功并返回双令牌', login.status === 200 && !!login.json?.data?.token && !!login.json?.data?.refreshToken, login.json)
  const loginBad = await api('POST', '/api/auth/login', { username: `smoke_a_${stamp}`, password: 'wrong12345' })
  check('错误密码 400', loginBad.status === 400, loginBad.json)

  const refresh = await api('POST', '/api/auth/refresh', { refreshToken: refreshA })
  check('刷新令牌成功', refresh.status === 200 && !!refresh.json?.data?.token, refresh.json)
  const refreshBad = await api('POST', '/api/auth/refresh', { refreshToken: tokenA })
  check('用访问令牌刷新被拒 401', refreshBad.status === 401, refreshBad.json)

  const me = await api('GET', '/api/auth/me', null, tokenA)
  check('me 返回用户（未加入家庭）', me.status === 200 && me.json?.data?.user?.username === `smoke_a_${stamp}` && me.json?.data?.family === null, me.json)
  const meNoAuth = await api('GET', '/api/auth/me')
  check('无 token 访问 me 401', meNoAuth.status === 401, meNoAuth.json)

  console.log('== 3. 家庭 ==')
  const createFamily = await api('POST', '/api/family', { name: '冒烟之家' }, tokenA)
  check('甲创建家庭成为管理员', createFamily.status === 200 && createFamily.json?.data?.role === 'admin' && /^[A-Z0-9]{6}$/.test(createFamily.json?.data?.inviteCode || ''), createFamily.json)
  const inviteCode = createFamily.json?.data?.inviteCode

  const joinBad = await api('POST', '/api/family/join', { inviteCode: 'XXXXXX' }, tokenB)
  check('无效邀请码 400', joinBad.status === 400, joinBad.json)
  const join = await api('POST', '/api/family/join', { inviteCode }, tokenB)
  check('乙凭邀请码加入', join.status === 200 && join.json?.data?.role === 'member', join.json)

  const familyInfo = await api('GET', '/api/family', null, tokenA)
  check('家庭信息含 2 名成员', familyInfo.json?.data?.members?.length === 2, familyInfo.json)
  const resetByMember = await api('POST', '/api/family/invite-code/reset', null, tokenB)
  check('成员重置邀请码被拒 403', resetByMember.status === 403, resetByMember.json)
  const resetByAdmin = await api('POST', '/api/family/invite-code/reset', null, tokenA)
  check('管理员重置邀请码成功', resetByAdmin.status === 200 && resetByAdmin.json?.data?.inviteCode !== inviteCode, resetByAdmin.json)

  console.log('== 4. 冰箱 + 菜谱匹配 ==')
  await api('POST', '/api/fridge', { groupName: '肉蛋', name: '鸡蛋 8 个' }, tokenA)
  await api('POST', '/api/fridge', { groupName: '调料干货', name: '生抽' }, tokenA)
  await api('POST', '/api/fridge', { groupName: '调料干货', name: '盐' }, tokenA)
  await api('POST', '/api/fridge', { groupName: '蔬菜', name: '小葱' }, tokenA)
  await api('POST', '/api/fridge', { groupName: '肉蛋', name: '鸡蛋 8 个' }, tokenA)
  const fridgeDup = await api('POST', '/api/fridge', { groupName: '肉蛋', name: '鸡蛋 8 个' }, tokenA)
  check('重复食材被拒 400', fridgeDup.status === 400, fridgeDup.json)

  const dishList = await api('GET', '/api/dish?match=1', null, tokenA)
  const tomato = dishList.json?.data?.find((d) => d.name === '番茄炒蛋')
  check('菜谱列表带缺失统计', Array.isArray(dishList.json?.data) && !!tomato, dishList.json?.data)
  check('番茄炒蛋缺番茄（冰箱里只有蛋/盐/葱/生抽）', tomato?.missing?.includes('番茄'), tomato)

  const dishDetail = await api('GET', `/api/dish/${tomato?.id}`, null, tokenA)
  const eggIng = dishDetail.json?.data?.ingredients?.find((i) => i.name === '鸡蛋')
  const tomIng = dishDetail.json?.data?.ingredients?.find((i) => i.name === '番茄')
  check('详情用料标注 have：鸡蛋有/番茄缺', eggIng?.have === true && tomIng?.have === false, dishDetail.json?.data?.ingredients)

  console.log('== 5. 采购清单 + 乐观锁 ==')
  const item = await api('POST', '/api/shopping', { name: '番茄 3 个', groupName: '蔬菜' }, tokenA)
  check('甲添加清单条目', item.status === 200 && item.json?.data?.version === 1, item.json)
  const itemId = item.json?.data?.id

  const updB = await api('PUT', `/api/shopping/${itemId}`, { done: true, version: 1 }, tokenB)
  check('乙勾选完成（version 1→2）', updB.status === 200 && updB.json?.data?.version === 2, updB.json)
  const conflict = await api('PUT', `/api/shopping/${itemId}`, { done: false, version: 1 }, tokenA)
  check('甲用旧 version 更新 → 409 冲突', conflict.status === 409 && conflict.json?.data?.currentVersion === 2, conflict.json)
  const fromDish = await api('POST', '/api/shopping/from-dish', { dishId: tomato?.id }, tokenA)
  check('按菜谱缺失食材一键加清单', fromDish.status === 200 && fromDish.json?.data?.inserted >= 1, fromDish.json)
  const shoppingList = await api('GET', '/api/shopping', null, tokenA)
  check('清单列表含来源与创建人', shoppingList.json?.data?.every((i) => i.owner && i.from), shoppingList.json?.data)

  console.log('== 6. 快递：粘贴解析 → 入库 → 已取 ==')
  const parsed = await api(
    'POST',
    '/api/express/parse',
    { text: '【中通快递】您的快递已到菜鸟驿站，取件码 8-3-1002，前往 2 层货架领取。' },
    tokenA
  )
  const cand = parsed.json?.data?.candidates?.[0]
  check('粘贴解析出取件码', cand?.code === '8-3-1002', cand)
  check('解析出驿站位置', (cand?.location || '').includes('菜鸟驿站'), cand)
  check('识别快递公司为中通', cand?.carrier === '中通', cand)

  const confirmed = await api('POST', '/api/express', { records: [{ ...cand, status: 'ok', source: 'paste' }] }, tokenA)
  check('确认入库', confirmed.status === 200 && confirmed.json?.data?.ids?.length === 1, confirmed.json)
  const expressId = confirmed.json?.data?.ids?.[0]

  const pending = await api('GET', '/api/express?taken=0', null, tokenA)
  check('待取列表含该记录', pending.json?.data?.some((r) => r.id === expressId && r.member === '测试甲'), pending.json?.data)

  const taken = await api('PUT', `/api/express/${expressId}/taken`, null, tokenA)
  check('标记已取', taken.status === 200, taken.json)
  const takenList = await api('GET', '/api/express?taken=1', null, tokenA)
  check('已取列表含该记录', takenList.json?.data?.some((r) => r.id === expressId), takenList.json?.data)

  console.log('== 7. 家庭日历 ==')
  const today = new Date()
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const evBad = await api('POST', '/api/event', { title: '无效类型', date: dateStr, type: '无效' }, tokenA)
  check('非法类型被拒 400', evBad.status === 400, evBad.json)

  const memberB = familyInfo.json?.data?.members?.find((m) => m.nickname === '测试乙')
  const ev = await api('POST', '/api/event', { title: '交兴趣班学费', date: dateStr, assigneeId: memberB?.id, type: '孩子' }, tokenA)
  check('甲新建事件并指派给乙', ev.status === 200 && !!ev.json?.data?.id, ev.json)

  const month = await api('GET', `/api/event/month?year=${today.getFullYear()}&month=${today.getMonth() + 1}`, null, tokenB)
  const created = month.json?.data?.find((e) => e.title === '交兴趣班学费')
  check('乙按月查到事件，指派人正确', created?.assignee === '测试乙' && created?.creator === '测试甲', created)
  const delByB = await api('DELETE', `/api/event/${created?.id}`, null, tokenB)
  check('非创建者删除被拒 403', delByB.status === 403, delByB.json)

  console.log('== 8. 首页聚合 ==')
  const summary = await api('GET', '/api/home/summary', null, tokenA)
  const s = summary.json?.data
  check('聚合返回待取快递数（已全取=0）', s?.pendingExpressCount === 0, s?.pendingExpressCount)
  check('聚合返回清单进度', s?.shopping?.total >= 2, s?.shopping)
  check('聚合返回今日事件', s?.eventsToday?.some((e) => e.title === '交兴趣班学费'), s?.eventsToday)
  // 事件指派给乙，甲的「我的待办」应为空
  check('甲的聚合不含指派给别人的待办', s?.myUpcoming === null, s?.myUpcoming)
  const summaryB = await api('GET', '/api/home/summary', null, tokenB)
  check('乙的聚合含指派给我的待办', summaryB.json?.data?.myUpcoming?.title === '交兴趣班学费', summaryB.json?.data?.myUpcoming)
  check('聚合返回冰箱匹配推荐', Array.isArray(s?.recommendDishes) && s.recommendDishes.length === 2, s?.recommendDishes)

  console.log('== 9. 权限边界 ==')
  const noToken = await api('GET', '/api/fridge')
  check('无 token 访问家庭接口 401', noToken.status === 401, noToken.json)

  console.log(`\n结果：${passed} 通过，${failed} 失败`)
  process.exit(failed ? 1 : 0)
}

main().catch((err) => {
  console.error('冒烟测试异常中断：', err)
  process.exit(1)
})
