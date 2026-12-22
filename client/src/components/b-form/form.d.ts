export type FormType = 'text' | 'password' | 'select'
export interface ItemOptionsInter {
  value: number
  text: string
}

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
}
