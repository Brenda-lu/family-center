<template>
  <uni-forms
    class="formComp"
    ref="baseFormRef"
    :label-position="showName ? 'top' : 'left'"
    :modelValue="curFields"
    :rules="initRules"
  >
    <block v-for="(_, _index) in formData" :key="_index">
      <uni-forms-item :name="_.value" :label="showName ? _.name : ''" v-if="!_.hide">
        <!-- 单选框 -->
        <uni-data-select
          v-if="_.type === 'select'"
          v-model="curFields[_.value]"
          :localdata="_.options"
          :placeholder="_.placeholder || `请选择${_.name}`"
          :disabled="_.disabled"
          @change="changeHandle($event, _)"
        />
        <!-- 单选面板 -->
        <view class="selectShowClass f_start" v-else-if="_.type === 'selectShow'">
          <view
            :class="['item', 'hint', { act: curFields[_.value] === opt.value }]"
            v-for="opt in _.options"
            :key="opt.value"
            @click="curFields[_.value] = opt.value"
          >
            {{ opt.text }}
          </view>
        </view>
        <!-- 日期 -->
        <uni-datetime-picker v-else-if="_.type === 'date'" v-model="curFields[_.value]" type="date" />
        <!-- 文本 -->
        <uni-easyinput
          v-else
          v-model="curFields[_.value]"
          :type="_.type"
          :placeholder="_.placeholder || _.name"
          :disabled="_.disabled"
          primaryColor="#153f37"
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
function validate(): any {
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

<style lang="scss" scoped>
.selectShowClass {
  flex-wrap: wrap;
  margin-bottom: -16rpx;

  .item {
    padding: 6rpx 28rpx;
    border: 1px solid var(--border);
    border-radius: 999rpx;
    margin: 0 16rpx 16rpx 0;

    &.act {
      background: var(--primary-bg);
      color: var(--primary);
      border-color: var(--primary);
    }
  }
}
</style>
