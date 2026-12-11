/** JWT 工具模块: 提供 token 的签发与校验能力，基于 RS256 非对称加密算法。*/
const jwt = require("jsonwebtoken");
const { PRIVATE_KEY, PUBLIC_KEY } = require("../app/config");

// 签发 token：payload 为载荷，expiresIn 为有效期（默认 1 天，单位秒）
const signToken = (payload, expiresIn = 60 * 60 * 24) => {
	return jwt.sign(payload, PRIVATE_KEY, { expiresIn, algorithm: "RS256" });
};

// 校验 token：使用公钥验证签名，校验失败会抛出异常
const verifyToken = token => {
	return jwt.verify(token, PUBLIC_KEY, { algorithms: ["RS256"] });
};

module.exports = { signToken, verifyToken };
