<template>
  <view
    class="pageComp"
    :style="{ paddingTop: top ? computed_top : 0, paddingBottom: computed_bottom }"
  >
    <view class="bg" v-if="bg"></view>
    <view class="bg bg_img" v-if="bgImg"></view>

    <view style="width: 100%; height: 100%"><slot /></view>

    <view class="footer" v-if="footer"> </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  bg: { type: Boolean, default: true },
  top: { type: Boolean, default: true },
  bottom: { type: Boolean, default: true },
  bgImg: { type: Boolean, default: false },
  footer: { type: Boolean, default: false }
})

/** 顶部状态栏高度 */
const computed_top = computed(() => {
  const statusBarHeight = uni.getWindowInfo().statusBarHeight || 0
  return `${statusBarHeight}px`
})

/** 底部安全区 + 页脚高度 */
const computed_bottom = computed(() => {
  const safeAreaInsetsBottom = uni.getSystemInfoSync().safeAreaInsets?.bottom || 0
  const footerHeight = '170rpx'

  if (props.footer && props.bottom) {
    return `calc(${safeAreaInsetsBottom}px + ${footerHeight})`
  } else if (props.bottom) {
    return `${safeAreaInsetsBottom}px`
  } else if (props.footer) {
    return footerHeight
  } else {
    return '0px'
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
    background: var(--bg);
    position: fixed;
    top: 0;
    left: 0;
    z-index: -10;

    // &.bg_img {
    //   background: url(@/assets/img/page-bg.jpg) no-repeat center;
    //   background-size: 750rpx 100vh;
    // }
  }

  .footer {
    position: absolute;
    left: 0;
    bottom: 0;
  }
}
</style>
