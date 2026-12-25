enum CatchType {
  Local,
  Session
}

class Cache {
  storage: Storage
  constructor(storage: CatchType) {
    this.storage = storage === CatchType.Local ? localStorage : sessionStorage
  }

  setCache(key: string, value: any) {
    this.storage.setItem(key, JSON.stringify(value))
  }

  getCache(key: string) {
    const result = this.storage.getItem(key)
    return result ? JSON.parse(result) : null
  }

  removeCache(key: string) {
    this.storage.removeItem(key)
  }

  clearCache() {
    this.storage.clear()
  }
}

const localCache = new Cache(CatchType.Local)
const sessionCache = new Cache(CatchType.Session)

export { localCache, sessionCache }
