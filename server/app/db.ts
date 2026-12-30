import mysql2 from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE } from './config'

// 创建连接池：相比单连接可复用连接、提升并发性能，避免频繁创建/销毁连接的开销
const connectPool = mysql2.createPool({
  host: MYSQL_HOST,
  port: Number(MYSQL_PORT),
  user: MYSQL_USER,
  password: MYSQL_PASSWORD,
  database: MYSQL_DATABASE,
  // dateStrings: DATE/DATETIME 以 'YYYY-MM-DD HH:mm:ss' 字符串返回，避免 mysql2 默认转成 JS Date 再 JSON 序列化出英文日期的问题
  dateStrings: true
})
const promisePool = connectPool.promise()

export async function exec<T>(sql: string, params: any[] = []): Promise<T> {
  const [rows] = await promisePool.execute(sql, params)
  return rows as T
}

/** 事务用原始连接（如创建家庭的多步写入） */
export async function getConnection(): Promise<PoolConnection> {
  return promisePool.getConnection()
}

export default promisePool
