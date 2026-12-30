/** 事件类型枚举（与 client mock 的 eventTypes、schema ENUM 三方对齐）。 */
export const EVENT_TYPES = ['聚餐', '孩子', '家务', '医疗', '出行', '其他'] as const

export type EventType = (typeof EVENT_TYPES)[number]
