/** 负责加载 .env 环境变量，并统一导出应用运行所需的配置项（端口、主机、数据库连接信息等）。*/
import fs from 'fs'
import path from 'path'
import dotenv from 'dotenv'
dotenv.config()

/** 读取私钥和公钥（JWT RS256 签发与校验用）。
 * 兼容两种运行形态：tsx 跑源码（__dirname = app/）、tsc 产物跑 dist（__dirname = dist/app/，
 * 回退到源码目录的 app/keys）。
 */
function loadKey(name: string): Buffer {
  const candidates = [path.resolve(__dirname, './keys'), path.resolve(__dirname, '../../app/keys')]
  for (const dir of candidates) {
    const filePath = path.join(dir, name)
    if (fs.existsSync(filePath)) return fs.readFileSync(filePath)
  }
  throw new Error(`找不到密钥文件 ${name}，请检查 app/keys/ 目录`)
}

const PRIVATE_KEY = loadKey('private.key')
const PUBLIC_KEY = loadKey('public.key')

export const { APP_PORT, APP_HOST, MYSQL_HOST, MYSQL_PORT, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE } = process.env
export { PRIVATE_KEY, PUBLIC_KEY }
