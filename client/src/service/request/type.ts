import type { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

export interface ajaxReturnType<T = any> {
  code: number
  message: string
  data: T
}

interface MyInterceptorsType<T> {
  requestSuccessFn?: (config: InternalAxiosRequestConfig) => InternalAxiosRequestConfig
  requestFailureFn?: (err: any) => any
  responseSuccessFn?: (res: AxiosResponse<ajaxReturnType<T>>) => AxiosResponse<ajaxReturnType<T>>
  responseFailureFn?: (err: any) => any
}

export interface MyAxiosRequestConfig<T = any> extends AxiosRequestConfig {
  interceptors?: MyInterceptorsType<T>
}
