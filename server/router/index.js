/** 自动扫描当前目录下的所有路由文件并注册到 Koa 应用，实现路由的自动加载。*/
const fs = require("fs");

module.exports = function () {
	fs.readdirSync(__dirname).forEach(_ => {
		if (_ === "index.js") return;
		// 动态引入同目录下的每个路由模块
		const item = require(`./${_}`);
		// 注册该路由模块的路由表（this 指向 Koa 实例）
		this.use(item.routes());
		this.use(item.allowedMethods());
	});
};
