// 判断值是否为空
export function _isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object') return Object.keys(value).length === 0
  return false
}

// 跳转页面
type NavType = 'navigateTo' | 'redirectTo' | 'reLaunch' | 'switchTab' | 'navigateBack'

export function _to(url: number, type: 'navigateBack'): void
export function _to(url: string, type: Exclude<NavType, 'navigateBack'>): void
export function _to(url: any, type: NavType = 'navigateTo') {
  if (type === 'navigateBack') uni.navigateBack({ delta: url })
  else (uni[type] as (opt: { url: string }) => void)({ url: `/pages${url}` })
}
