# 项目结构

基于 Node.js + Koa + MySQL 的模板项目，采用 router → controller → service → db 的分层结构。

## 目录树

```text
koa-mysql-template/
├── index.js                     # 应用启动入口：启动 HTTP 服务、注册优雅退出
├── package.json                 # 依赖与脚本
├── .env.example                 # 环境变量示例（复制为 .env 后填真实值）
├── .gitignore                   # Git 忽略规则（忽略 .env、app/keys、node_modules 等）
├── README.md                    # 项目说明
│
├── app/
│   ├── index.js                 # 创建 Koa 实例，按顺序装配中间件与路由
│   ├── config.js                # 加载 .env、读取密钥、校验必需变量并导出配置
│   ├── db.js                    # MySQL 连接池（Promise 版）
│   └── keys/
│       ├── private.key          # JWT 私钥（不提交仓库）
│       └── public.key           # JWT 公钥（不提交仓库）
│
├── router/
│   ├── index.js                 # 路由自动扫描与注册
│   └── user.router.js           # /user 相关路由
│
├── controller/
│   └── user.controller.js       # 用户控制器：处理请求、调用 service 并返回响应
│
├── service/
│   └── user.service.js          # 用户业务逻辑与数据库访问
│
├── middleware/
│   ├── common/                  # 全局通用中间件
│   │   ├── errorHandler.js      # 统一错误处理 + 404
│   │   ├── logger.js            # 请求访问日志
│   │   ├── cors.js              # 跨域处理
│   │   └── security.js          # 安全响应头
│   └── user.middleware.js       # 示例路由级中间件
│
└── utils/
    ├── jwt.js                   # JWT 签发/校验（RS256）
    └── bcryptPass.js            # bcrypt 密码加密
```

## 分层职责

| 目录          | 职责                                                    |
| ------------- | ------------------------------------------------------- |
| `app/`        | 应用与基础设施：Koa 实例装配、配置加载、数据库连接      |
| `router/`     | 定义 URL 与 HTTP 方法，绑定中间件与控制器，不做业务逻辑 |
| `controller/` | 解析请求参数、调用 service、组装并返回响应              |
| `service/`    | 业务逻辑与数据库访问（SQL 在此编写）                    |
| `middleware/` | `common/` 为全局中间件；其余为按路由挂载的中间件        |
| `utils/`      | 与业务无关的通用工具（JWT、加密等）                     |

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
路由中间件      （如 user.middleware.js 的 passed）
  ↓
controller → service → db
  ↓
响应
```

## 启动链路

```text
index.js
  ├── require("./app")          → 装配 Koa 实例与中间件
  ├── require("./app/db")       → 创建 MySQL 连接池
  └── app.listen(APP_PORT)      → 启动服务，监听 SIGINT/SIGTERM 优雅退出
```

## 关键约定

- **新增路由**：在 `router/` 下新建 `xxx.router.js`，导出 koa-router 实例，会被 `router/index.js` 自动加载。
- **新增全局中间件**：放入 `middleware/common/`，并在 `app/index.js` 中按顺序 `app.use()`。
- **新增业务模块**：按 `router` → `controller` → `service` 分层添加对应文件。
- **配置与密钥**：环境变量写入 `.env`（参考 `.env.example`）；JWT 密钥放在 `app/keys/`，均已配置忽略，不入库。
