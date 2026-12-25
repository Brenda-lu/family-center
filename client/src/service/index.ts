import MyRequest from './request/index'
import { localCache } from '@/utils/cache'

export const myRequest = new MyRequest({
  baseURL: import.meta.env.VITE_BASE_URL,
  timeout: 10000,
  interceptors: {
    requestSuccessFn: (config) => {
      const token = localCache.getCache('token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    }
  }
})
