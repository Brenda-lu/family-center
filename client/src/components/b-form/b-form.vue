<template>
  <uni-forms class="formComp" ref="baseFormRef" :modelValue="curFields" :rules="initRules">
    <block v-for="(_, _index) in formData" :key="_index">
      <uni-forms-item :name="_.value" :label="showName ? _.name : ''" :label-width="showName ? 75 : 0" v-if="!_.hide">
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
          :placeholder="_.placeholder || _.name"
          :disabled="edit"
          @confirm="emit('keyUp', _)"
        />
      </uni-forms-item>
    </block>
  </uni-forms>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { _isEmpty } from '@/utils'
import type { FormItemInter } from './form'
import type { UniFormsRules, UniFormsInstance } from '@uni-helper/uni-ui-types'

interface FormPropsInter {
  formData: FormItemInter[]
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
    },
    {
      value: 'select1',
      type: 'select',
      name: '测试单选',
      placeholder: '测试单选',
      required: true,
      options: [
        {
          value: 0,
          text: '选项1'
        }
      ]
    }
  ],
  edit: false,
  showName: false
})
const emit = defineEmits(['change', 'keyUp'])
defineExpose({ validate })

let initRules: UniFormsRules = {}
let initData: Record<string, any> = {}
for (const k of props.formData) {
  initData[k.value] = k.valueShow ?? ''
  initRules[k.value] = { rules: k.rules }
}

// 初始化表单
const curFields = reactive(initData)
// 表单验证
const baseFormRef = ref<UniFormsInstance>()
function validate() {
  return new Promise(async (resolve, reject) => {
    if (!baseFormRef.value) return
    try {
      const formRes = await baseFormRef.value.validate?.()
      resolve(formRes)
    } catch (error) {
      reject(error)
    }
  })
}

function changeHandle(e: Event, item: FormItemInter) {
  console.log(e, item)
}
</script>
