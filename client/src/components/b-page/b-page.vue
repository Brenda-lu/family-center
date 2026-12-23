<template>
  <view class="pageComp" :style="{ paddingTop: top ? computed_top : 0, paddingBottom: computed_bottom }">
    <view class="bg" v-if="bg" />
    <view style="width: 100%; height: 100%"><slot /></view>

    <b-tabbar :current="currentIndex" v-if="index" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface pageProps {
  bg: boolean
  top: boolean
  index?: string
}
const props = withDefaults(defineProps<pageProps>(), {
  bg: true,
  top: true
})

// 当前标签
const currentIndex = computed(() => props.index)
// 顶部状态栏高度
const computed_top = computed(() => {
  const statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  return `${statusBarHeight}px`
})
// 底部安全区 + 页脚高度
const computed_bottom = computed(() => {
  const safeAreaInsetsBottom = uni.getSystemInfoSync().safeAreaInsets?.bottom || 0
  const footerHeight = '120rpx'

  if (props.index) {
    return `calc(${safeAreaInsetsBottom}px + ${footerHeight})`
  } else {
    return `${safeAreaInsetsBottom}px`
  }
})
</script>

<style lang="scss" scoped>
.pageComp {
  width: 750rpx;
  min-height: 100vh;
  position: relative;

  .bg {
    width: 100vw;
    height: 100vh;
    // background: var(--bg);
    background: #fff;
    position: fixed;
    top: 0;
    left: 0;
    z-index: -10;
  }
}
</style>
