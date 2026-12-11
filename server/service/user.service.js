/** 用户 service 层: 承载业务逻辑与数据库访问，供 controller 调用，形成 controller → service → db 的分层。*/
const db = require("../app/db");

class UserService {
	async findById(id) {
		const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [id]);
		return rows;
	}
}

module.exports = new UserService();
