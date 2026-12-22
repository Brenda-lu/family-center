<template>
  <view class="navbarComp" @click="emit('back')">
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
</template>

<script setup lang="ts">
// 导航栏属性
interface NavbarProps {
  title: string
}
defineProps<NavbarProps>()

// 导航栏事件
interface NavbarEmits {
  (e: 'back'): void
}
const emit = defineEmits<NavbarEmits>()
</script>

<style lang="scss" scoped>
.navbarComp {
  display: flex;
  align-items: center;
  padding: 32rpx 24rpx;

  svg {
    width: 22px;
    height: 22px;
  }

  .title {
    font-size: 32rpx;
    font-weight: 600;
    margin-left: 12rpx;
  }
}
</style>
