import axios from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import type { MyAxiosRequestConfig, ajaxReturnType } from './type'

export default class MyRequest {
  instance: AxiosInstance

  constructor(config: MyAxiosRequestConfig) {
    this.instance = axios.create(config)

    // 每个实例都添加拦截器
    this.instance.interceptors.request.use(
      (config) => config,
      (err) => Promise.reject(err)
    )

    this.instance.interceptors.response.use(
      (res) => res,
      (err) => Promise.reject(err)
    )

    // 单独添加拦截器的实例
    if (config.interceptors) {
      this.instance.interceptors.request.use(config.interceptors.requestSuccessFn, config.interceptors.requestFailureFn)
      this.instance.interceptors.response.use(
        config.interceptors.responseSuccessFn,
        config.interceptors.responseFailureFn
      )
    }
  }

  request<T = any>(config: MyAxiosRequestConfig<T>): Promise<T> {
    // 单次请求拦截
    if (config.interceptors?.requestSuccessFn) {
      config = config.interceptors.requestSuccessFn(config as InternalAxiosRequestConfig)
    }

    return new Promise<T>((resolve, reject) => {
      this.instance
        .request<ajaxReturnType<T>>(config)
        .then((res) => {
          if (config.interceptors?.responseSuccessFn) {
            res = config.interceptors.responseSuccessFn(res)
          }

          const { code, message, data } = res.data
          if (code === 0) {
            resolve(data)
          } else {
            uni.showToast({ title: message || '请求失败', icon: 'none' })
            reject(res.data)
          }
        })
        .catch((err) => {
          uni.showToast({ title: err?.response?.data?.message ?? err?.message ?? '请求失败', icon: 'none' })
          reject(err?.response?.data ?? err)
        })
    })
  }

  get<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request<T>({ ...config, method: 'GET' })
  }
  post<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request<T>({ ...config, method: 'POST' })
  }
  delete<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request<T>({ ...config, method: 'DELETE' })
  }
  patch<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request<T>({ ...config, method: 'PATCH' })
  }
}
