# 全家计划

一个管全家的事的家庭协作应用：吃什么、买什么、快递到了没、家里有什么安排。

**家庭邀请码**下共享四类数据——菜谱（冰箱食材匹配推荐）、采购清单（乐观锁并发协作）、快递大厅（截图 OCR 识别取件码）、家庭日历（事件式安排、指派到人）。

## 功能模块

| 模块 | 核心能力 |
| --- | --- |
| 菜谱 | 多维筛选、按家庭食材池计算匹配度、缺失食材最少优先排序 |
| 采购清单 | 家庭共享、菜谱食材一键合并去重、version + 行锁并发冲突保护 |
| 快递 | 服务端 tesseract.js 中文 OCR + 正则解析引擎（取件码 / 驿站位置）、识别结果人工确认后入库 |
| 家庭日历 | 事件式模型：日期、时段、类型（聚餐/孩子/家务/医疗/出行）、指派成员、月视图 |
| 管理端 | PC 后台：菜谱库维护、家庭管理、操作日志（脱敏）、配置化表格与查询区 |

## 技术栈

- **client/** 用户端 H5 —— uni-app + Vue3 + TypeScript（strict + vue-tsc）
- **backend/** 管理端 PC —— Vue3 + Vite + TypeScript
- **server/** 服务端 API —— Node + Koa + TypeScript（strict）+ MySQL（Sequelize），router → controller → service → model 分层
- 全链路 TS strict；JWT RS256 双令牌、bcrypt、RSA 密码加密传输、家庭数据范围隔离、写操作限流与日志

## 目录结构

```text
全家计划/
├── client/    # 用户端 H5（uni-app + Vue3 + TS）
├── backend/   # 管理端 PC（Vue3 + Vite + TS）
├── server/    # 服务端 API（Koa + TS + MySQL）
└── docs/      # 需求文档、最小执行计划、原型图
```

## 文档

- [需求文档](./docs/全家计划-需求文档.md)
- [最小执行计划](./docs/全家计划-最小执行计划.md)
- [原型图](./docs/全家计划-原型图.html)（浏览器直接打开，支持深色模式）

## 快速开始

> 当前为 UI 原型阶段（mock 数据，未接后端）。启动方式：

```bash
# 用户端 H5（uni-app），默认 http://localhost:5174
cd client
npm install
npm run dev:h5

# 管理端 PC（Element Plus），默认 http://localhost:5173
cd backend
npm install
npm run dev
```

构建：`npm run build:h5`（client）、`npm run build`（backend，含 vue-tsc 类型检查）。

## License

MIT
