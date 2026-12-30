# 项目结构

基于 Node.js + Koa + MySQL + **TypeScript（strict）** 的分层项目，router → controller → service → db。

## 目录树

```text
server/
├── index.ts                     # 应用启动入口：启动 HTTP 服务、注册优雅退出
├── package.json                 # 依赖与脚本（dev/build/start/type-check/smoke）
├── tsconfig.json                # TS 配置（strict、CommonJS 产物到 dist/）
├── .env.example                 # 环境变量示例（复制为 .env 后填真实值）
├── .gitignore                   # Git 忽略规则（忽略 .env、app/keys、dist、uploads 等）
│
├── types/                       # 全局类型声明（typeRoots）
│   ├── koa.d.ts                 # Koa Context 扩展（ctx.user / ctx.member / ctx.file）
│   └── entities.ts              # 数据库表行类型（与 schema.sql 一一对应）
│
├── app/
│   ├── index.ts                 # 创建 Koa 实例，按顺序装配中间件与路由
│   ├── config.ts                # 加载 .env、读取密钥、required() 校验必需变量
│   ├── db.ts                    # MySQL 连接池 + 类型化 query/insert/run helper
│   └── keys/
│       ├── private.key          # JWT 私钥（不提交仓库）
│       └── public.key           # JWT 公钥（不提交仓库）
│
├── database/                    # 保持 JS 的工具脚本
│   ├── schema.sql               # 全量建表语句（10 张表，可重复执行）
│   └── run-migrate.js           # 迁移脚本：建表 + 写入种子菜谱
│
├── router/
│   ├── index.ts                 # 路由自动扫描与注册（兼容 tsx / dist 两种形态）
│   ├── auth.router.ts           # /api/auth 注册/登录/刷新/me
│   ├── family.router.ts         # /api/family 创建/加入/信息/重置邀请码
│   ├── dish.router.ts           # /api/dish 菜谱列表（冰箱匹配）/详情
│   ├── fridge.router.ts         # /api/fridge 冰箱食材池
│   ├── shopping.router.ts       # /api/shopping 采购清单（乐观锁 409）
│   ├── express.router.ts        # /api/express 粘贴解析/OCR/入库/已取
│   ├── event.router.ts          # /api/event 家庭日历事件
│   ├── home.router.ts           # /api/home 首页聚合
│   └── user.router.ts           # /user 练习用旧路由（正式接口在 /api 下）
│
├── controller/                  # 与 router 一一对应：auth/family/dish/fridge/shopping/express/event/home
│
├── service/                     # 业务逻辑与 SQL：与 controller 一一对应，另有 event.types.ts 枚举
│
├── middleware/
│   ├── common/                  # 全局通用中间件
│   │   ├── errorHandler.ts      # 统一错误处理 + 404（识别 HttpError 业务错误码）
│   │   ├── logger.ts            # 请求访问日志
│   │   ├── cors.ts              # 跨域处理
│   │   └── security.ts          # 安全响应头
│   ├── auth.middleware.ts       # authRequired / familyRequired / familyOptional
│   └── user.middleware.ts       # 练习用旧中间件（正式流程在 auth 模块）
│
├── scripts/
│   └── smoke-test.js            # 全链路冒烟测试（42 项断言，保持 JS，与实现语言无关）
│
└── utils/
    ├── jwt.ts                   # JWT 签发/校验（RS256）
    ├── bcryptPass.ts            # bcrypt 密码加密
    ├── httpError.ts             # HttpError 业务错误类 + mysql 错误码提取
    ├── parser.ts                # 快递文本解析引擎（正则，移植自全家快递）
    └── ocr.ts                   # tesseract.js 识别封装（chi_sim，失败自动降级）
```

## 常用命令

```bash
npm run dev         # tsx watch 开发（跑 TS 源码，改文件自动重启）
npm run build       # tsc 编译到 dist/
npm run start       # node dist/index.js 生产启动
npm run type-check  # tsc --noEmit 只做类型检查
npm run smoke       # 42 项全链路冒烟（需服务已启动）
```

## 分层职责

| 目录          | 职责                                                    |
| ------------- | ------------------------------------------------------- |
| `types/`      | 全局类型：Koa Context 扩展、数据库表行接口              |
| `app/`        | 应用与基础设施：Koa 实例装配、配置加载、数据库连接      |
| `router/`     | 定义 URL 与 HTTP 方法，绑定中间件与控制器，不做业务逻辑 |
| `controller/` | 解析请求参数、调用 service、组装并返回响应              |
| `service/`    | 业务逻辑与数据库访问（SQL 在此编写）                    |
| `middleware/` | `common/` 为全局中间件；其余为按路由挂载的中间件        |
| `utils/`      | 与业务无关的通用工具（JWT、加密、解析引擎等）           |

## 请求处理流程

```text
请求
  ↓
errorHandler   （最外层，统一捕获异常与 404）
  ↓
security       （安全响应头）
  ↓
cors           （跨域）
  ↓
logger         （访问日志）
  ↓
bodyParser     （解析请求体）
  ↓
router         （自动加载 router/ 下所有路由）
  ↓
路由中间件      （authRequired → familyRequired → …）
  ↓
controller → service → db
  ↓
响应
```

## 启动链路

```text
index.ts
  ├── import "./app"        → 装配 Koa 实例与中间件
  ├── import "./app/db"     → 创建 MySQL 连接池
  └── app.listen(APP_PORT)  → 启动服务，监听 SIGINT/SIGTERM 优雅退出
```

## 关键约定

- **新增路由**：在 `router/` 下新建 `xxx.router.ts`，默认导出 koa-router 实例，会被 `router/index.ts` 自动加载。
- **新增全局中间件**：放入 `middleware/common/`，并在 `app/index.ts` 中按顺序 `app.use()`。
- **新增业务模块**：按 `router` → `controller` → `service` 分层添加对应 `.ts` 文件，表行类型加到 `types/entities.ts`。
- **类型化查询**：service 里用 `query<RowType>(sql, params)` / `insert()` / `run()`，不直接摸连接池。
- **业务错误**：service 抛 `new HttpError(code, message, data?)`，errorHandler 统一转响应（如清单 409 冲突附 currentVersion）。
- **配置与密钥**：环境变量写入 `.env`（参考 `.env.example`）；JWT 密钥放在 `app/keys/`，均已配置忽略，不入库。
