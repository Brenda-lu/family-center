/** 密码加密工具模块: 使用 MD5 算法对明文密码做哈希，返回 32 位十六进制字符串。*/
const crypto = require("crypto"); // 引入 Node.js 内置加密模块

module.exports = password => {
	return crypto.createHash("md5").update(password).digest("hex");
};
