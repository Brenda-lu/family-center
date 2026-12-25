/** 基于 mysql2 创建 MySQL 连接池，并以 Promise 形式导出，便于配合 async/await 使用。*/
const mysql2 = require("mysql2");
const {
	MYSQL_HOST,
	MYSQL_PORT,
	MYSQL_USER,
	MYSQL_PASSWORD,
	MYSQL_DATABASE,
} = require("./config");

// 创建连接池：相比单连接可复用连接、提升并发性能，避免频繁创建/销毁连接的开销
// dateStrings: DATE/DATETIME 以 'YYYY-MM-DD HH:mm:ss' 字符串返回，
// 避免 mysql2 默认转成 JS Date 再 JSON 序列化出英文日期的问题
const connectPool = mysql2.createPool({
	host: MYSQL_HOST,
	port: MYSQL_PORT,
	user: MYSQL_USER,
	password: MYSQL_PASSWORD,
	database: MYSQL_DATABASE,
	dateStrings: true,
});

module.exports = connectPool.promise();
