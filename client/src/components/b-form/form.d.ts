export type FormType = 'text' | 'password' | 'select' | string
export interface ItemOptionsInter {
  value: number | string
  text: string
}

export type { UniFormsRulesRule } from '@uni-helper/uni-ui-types'
export interface FormItemInter {
  value: string
  name: string
  type?: FormType
  required?: boolean
  placeholder?: string
  options?: ItemOptionsInter[]
  disabled?: boolean
  valueShow?: string
  hide?: boolean
  rules?: Array<UniFormsRulesRule>
}
