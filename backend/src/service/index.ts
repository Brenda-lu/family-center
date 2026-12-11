import { BASE_URL, TIME_OUT } from './config/index'
import MyRequest from './request/index'

export const myRequest = new MyRequest({
  baseURL: BASE_URL,
  timeout: TIME_OUT
})
