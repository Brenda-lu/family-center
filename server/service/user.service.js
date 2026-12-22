/** 用户 service 层: 承载业务逻辑与数据库访问，供 controller 调用，形成 controller → service → db 的分层。*/
const db = require('../app/db')

class UserService {
  name = 'users'

  async createUser(username, password) {
    const [rows] = await db.execute(`INSERT INTO ${this.name} (username,password) VALUES (?,?)`, [
      username,
      password
    ])
    console.log(rows)
    return rows
  }

  async findByName(username) {
    const [rows] = await db.execute(`SELECT * FROM ${this.name} WHERE username = ?`, [username])
    return rows
  }

  async getPassByName(username) {
    const [rows] = await db.execute(`SELECT password FROM ${this.name} WHERE username = ?`, [
      username
    ])
    return rows
  }
  // async findById(id) {
  //   const [rows] = await db.execute(`SELECT * FROM ${this.name} WHERE id = ?`, [id])
  //   return rows
  // }
}

module.exports = new UserService()
