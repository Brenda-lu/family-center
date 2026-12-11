import type {
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

interface MyInterceptorsType<T> {
  requestSuccessFn?: (
    config: InternalAxiosRequestConfig,
  ) => InternalAxiosRequestConfig;
  requestFailureFn?: (err: any) => any;
  responseSuccessFn?: (res: AxiosResponse<T>) => AxiosResponse<T>;
  responseFailureFn?: (err: any) => any;
}

export interface MyAxiosRequestConfig<
  T = AxiosResponse,
> extends AxiosRequestConfig {
  interceptors?: MyInterceptorsType<T>;
}
