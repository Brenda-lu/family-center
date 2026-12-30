import type { UniEasyinputType, UniFormsRulesRule } from '@uni-helper/uni-ui-types'

export type FormType = 'select' | 'selectShow' | 'date'
export interface ItemOptionsInter {
  value: number | string
  text: string
}

export interface FormItemInter {
  value: string
  name: string
  type?: UniEasyinputType | FormType
  required?: boolean
  placeholder?: string
  options?: ItemOptionsInter[]
  disabled?: boolean
  valueShow?: string
  hide?: boolean
  rules?: Array<UniFormsRulesRule>
}
