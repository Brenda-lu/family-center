/** 自动扫描当前目录下的所有路由文件并注册到 Koa 应用，实现路由的自动加载。 */
import fs from 'fs'
import type Koa from 'koa'
import type { Middleware } from 'koa'

export function registerRoutes(app: Koa): void {
	for (const file of fs.readdirSync(__dirname)) {
		// 兼容两种运行形态：tsx 跑源码（.ts）、tsc 产物跑 dist（.js）
		if (!/\.(js|ts)$/.test(file)) continue
		if (/^index\.(js|ts)$/.test(file)) continue
		// 动态引入同目录下的每个路由模块。tsx 转译后 require 得到 { default: router } 包装，
		// tsc CJS 产物得到 router 本体，两种形态都要兼容
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		const mod = require(`./${file}`) as {
			default?: { routes: () => Middleware; allowedMethods: () => Middleware }
			routes?: () => Middleware
			allowedMethods?: () => Middleware
		}
		const item = mod.default ?? { routes: mod.routes!, allowedMethods: mod.allowedMethods! }
		app.use(item.routes())
		app.use(item.allowedMethods())
	}
}
