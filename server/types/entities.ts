interface baseRow {
  id: number
  createAt?: string
  updateAt?: string
}

/** users 用户表 */
export interface UsersRow extends baseRow {
  username: string
  password?: string
}

/** family 表 */
export interface FamilyRow extends baseRow {
  name: string
  invite_code: string
  user_id: number
}

/** family_member 表 */
export interface FamilyMemberRow extends baseRow {
  family_id: number
  user_id: number
  role: 'admin' | 'member'
}

/* ---------------------------------- 以下未确认 --------------------------------- */

/** shopping_item 表 */
export interface ShoppingItemRow {
  id: number
  family_id: number
  name: string
  group_name: string
  from_text: string
  done: number
  version: number
  dish_id: number | null
  owner_id: number
  created_at?: string
}

/** express_record 表 */
export interface ExpressRecordRow {
  id: number
  family_id: number
  creator_id: number
  code: string
  location: string
  carrier: string
  source: 'paste' | 'ocr'
  status: 'ok' | 'needs_review'
  raw_text: string | null
  image_path: string | null
  taken: number
  taken_at: string | null
  created_at?: string
}

/** calendar_event 表 */
export interface CalendarEventRow {
  id: number
  family_id: number
  creator_id: number
  title: string
  event_date: string
  time_str: string | null
  assignee_id: number | null
  type: string
}
