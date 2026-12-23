<template>
  <view class="navbarComp f_between">
    <view class="f_start" @click="backHandle">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M15 18l-6-6 6-6" />
      </svg>

      <view class="title">{{ title }}</view>
    </view>

    <slot name="right" />
  </view>
</template>

<script setup lang="ts">
import { _to } from '@/utils'

const props = withDefaults(defineProps<{ title: string; back: boolean }>(), {
  title: '标题',
  back: false
})
const emit = defineEmits<{ (e: 'back'): void }>()

function backHandle() {
  if (props.back) {
    emit('back')
  } else {
    _to(1, 'navigateBack')
  }
}
</script>

<style lang="scss" scoped>
.navbarComp {
  padding: 32rpx 24rpx;

  svg {
    width: 22px;
    height: 22px;
  }

  .title {
    font-size: 34rpx;
    font-weight: 600;
    margin-left: 12rpx;
  }
}
</style>
