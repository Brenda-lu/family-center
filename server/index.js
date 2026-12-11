/** 应用启动入口：负责加载 Koa 应用实例、初始化数据库连接池，并启动 HTTP 服务监听端口。*/
const app = require("./app");
const connectPool = require("./app/db");
const { APP_PORT, APP_HOST } = require("./app/config");

// 启动 HTTP 服务，保存 server 实例用于后续优雅关闭
const server = app.listen(APP_PORT, () => {
	console.log(`app is running at ${APP_HOST}:${APP_PORT}`);
});

// 优雅退出：收到终止信号时先停止接收新请求，再关闭数据库连接池
const shutdown = signal => {
	console.log(`收到 ${signal}，正在关闭服务...`);
	// 关闭数据库连接池，释放连接资源
	server.close(async () => {
		await connectPool.end();
		console.log("服务已关闭");
		process.exit(0);
	});
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
