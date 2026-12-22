<template>
  <uni-forms class="formComp" ref="baseForm" :modelValue="curFields">
    <block v-for="(_, _index) in formData" :key="_index">
      <uni-forms-item
        :label="showName ? _.name : ''"
        :label-width="showName ? 75 : 0"
        :required="showName && _.required"
        v-if="!_.hide"
        :style="{ marginBottom: distance }"
      >
        <uni-data-select
          v-if="_.type === 'select'"
          v-model="curFields[_.value]"
          :localdata="_.options"
          :placeholder="_.placeholder || `请选择${_.name}`"
          :disabled="edit || _.disabled"
          @change="changeHandle($event, _)"
        />

        <uni-easyinput
          :inputBorder="false"
          placeholderStyle="font-size:26rpx"
          primaryColor="#153f37"
          v-else
          v-model="curFields[_.value]"
          :type="_.type"
          :placeholder="_.placeholder || `请输入${_.name}`"
          :disabled="edit"
          @input="inputHandle($event, _)"
          @confirm="emit('keyUp', _)"
        />
      </uni-forms-item>
    </block>
  </uni-forms>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { _isEmpty } from '@/utils'
import type { FormItemInter } from './form'
// import type {}

interface FormPropsInter {
  formData: FormItemInter[]
  distance?: string
  edit?: boolean
  showName?: boolean
}
const props = withDefaults(defineProps<FormPropsInter>(), {
  formData: () => [
    {
      value: 'name',
      name: '姓名',
      type: 'text',
      placeholder: '请输入姓名',
      disabled: false,
      valueShow: '占位符'
    }
  ],
  distance: '24rpx',
  edit: false,
  showName: false
})
const emit = defineEmits(['change', 'keyUp'])

let initData: Record<string, any> = {}
for (const k of props.formData) {
  initData[k.value] = k.valueShow ?? ''
}
const curFields = reactive(initData)

function changeHandle(e: Event, item: FormItemInter) {
  console.log(e, item)
}
function inputHandle(e: any, item: FormItemInter) {
  const { value } = item
  const eTarget = e?.detail?.value as string | number

  let result: any
  // 处理选择器类型的输入
  if (item.type === 'picker') {
    item.index = eTarget
    result = item.options[item.index].id
  } else {
    result = eTarget
  }

  // 输入过滤和XSS防护
  if (typeof result === 'string') {
    result = result.replace(/<script[^>]*>.*?<\/script>/gi, '')
    result = result.replace(/<[^>]*>/g, '') // 移除HTML标签
    result = result.replace(/javascript:/gi, '') // 移除javascript协议
    result = result.replace(/on\w+\s*=/gi, '') // 移除事件处理器

    // 限制输入长度防止缓冲区溢出
    if (item.type !== 'password' && result.length > 100) {
      result = result.substring(0, 100)
    }
  }

  // 执行表单验证
  item.error = validItem(item, result)

  // 更新表单数据并触发变化事件
  curForm.value.field[value] = result
  emit('change', { [value]: result }, curForm.value.field)
}

/** 表单项验证：根据类型执行对应验证规则，true 表示验证失败 */
function validItem(item: any, result: any): boolean {
  switch (item.type) {
    case 'email':
      return !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/.test(result)

    case 'tel':
      return !/^1[3456789]\d{9}$/.test(result) // 中国手机号格式验证

    case 'code':
      return !/^\d{6}$/.test(result) // 6位数字验证码验证

    case 'password':
      // 密码长度验证：至少 8 位
      return !result || result.length < 8

    default:
      return _isEmpty(result) // 默认验证：检查是否为空
  }
}

/** 重置表单：清空所有字段值并重置错误状态 */
// function reset() {
//   if (!_isEmpty(curForm.value.data)) {
//     curForm.value.data.forEach((item: any) => {
//       curForm.value.field[item.value] = ''
//       item.error = false
//     })
//   }
// }

/** 表单整体验证：返回 true 表示全部通过 */
// function valid(): boolean {
//   const errArr: any[] = []

//   if (!_isEmpty(curForm.value.data)) {
//     curForm.value.data.forEach((v: any) => {
//       // 必填项执行格式验证；非必填但有值也执行格式验证；非必填且为空则跳过
//       v.error = v.required
//         ? validItem(v, curForm.value.field[v.value])
//         : _isEmpty(curForm.value.field[v.value])
//           ? false
//           : validItem(v, curForm.value.field[v.value])

//       if (v.error) errArr.push(v)
//     })
//   }

//   return _isEmpty(errArr)
// }

// 暴露给父组件调用（如通过 ref.valid() 触发表单验证）
// defineExpose({ valid, reset })
</script>
