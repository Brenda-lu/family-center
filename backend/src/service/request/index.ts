import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type { MyAxiosRequestConfig } from './type';

export default class MyRequest {
  instance: AxiosInstance;

  constructor(config: MyAxiosRequestConfig) {
    this.instance = axios.create(config);

    // 每个实例都添加拦截器
    this.instance.interceptors.request.use(
      (config) => {
        console.log('全局请求成功的拦截');
        return config;
      },
      (err) => {
        console.log('全局请求失败的拦截');
        return err;
      },
    );

    this.instance.interceptors.response.use(
      (res) => {
        console.log('全局响应成功的拦截');
        return res;
      },
      (err) => {
        console.log('全局响应失败的拦截');
        return err;
      },
    );

    // 单独添加拦截器的实例
    if (config.interceptors) {
      this.instance.interceptors.request.use(
        config.interceptors.requestSuccessFn,
        config.interceptors.requestFailureFn,
      );
      this.instance.interceptors.response.use(
        config.interceptors.responseSuccessFn,
        config.interceptors.responseFailureFn,
      );
    }
  }

  request<T>(config: MyAxiosRequestConfig<T>): Promise<T> {
    // 单次请求拦截
    if (config.interceptors?.requestSuccessFn) {
      config = config.interceptors.requestSuccessFn(
        config as InternalAxiosRequestConfig,
      );
    }

    return new Promise<T>((resolve, reject) => {
      this.instance
        .request<T>(config)
        .then((res) => {
          if (config.interceptors?.responseSuccessFn) {
            res = config.interceptors.responseSuccessFn(res);
          }
          resolve(res.data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  }

  get<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request({ ...config, method: 'GET' });
  }
  post<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request({ ...config, method: 'POST' });
  }
  delete<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request({ ...config, method: 'DELETE' });
  }
  patch<T = any>(config: MyAxiosRequestConfig<T>) {
    return this.request({ ...config, method: 'PATCH' });
  }
}
