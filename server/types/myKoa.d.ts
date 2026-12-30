import type { Context } from 'koa'

export interface newContext extends Context {
  request: {
    body: Record<string, any>
  }
  query: {
    [item: string]: any
  }
}
