/**
 * 负责加载 .env 环境变量，并统一导出应用运行所需的配置项（端口、主机、数据库连接信息等）。
 */
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv"); // dotenv 模块，用于把 .env 文件中的变量加载到 process.env 中
dotenv.config();

// 读取私钥和公钥
const PRIVATE_KEY = fs.readFileSync(
	path.resolve(__dirname, "./keys/private.key"),
);
const PUBLIC_KEY = fs.readFileSync(
	path.resolve(__dirname, "./keys/public.key"),
);

// 启动时校验必需的环境变量，缺失则直接抛出明确错误，避免后续出现难以定位的问题
const REQUIRED_ENV = [
	"APP_PORT",
	"APP_HOST",
	"MYSQL_HOST",
	"MYSQL_PORT",
	"MYSQL_USER",
	"MYSQL_PASSWORD",
	"MYSQL_DATABASE",
];
const missingEnv = REQUIRED_ENV.filter(key => !process.env[key]);
if (missingEnv.length) {
	throw new Error(
		`缺少必需的环境变量：${missingEnv.join(", ")}，请参考 .env.example 配置 .env 文件`,
	);
}

module.exports = {
	APP_PORT,
	APP_HOST,
	MYSQL_HOST,
	MYSQL_PORT,
	MYSQL_USER,
	MYSQL_PASSWORD,
	MYSQL_DATABASE,
} = process.env;

// 导出密钥（用于 JWT 签发与校验）
module.exports.PRIVATE_KEY = PRIVATE_KEY;
module.exports.PUBLIC_KEY = PUBLIC_KEY;
