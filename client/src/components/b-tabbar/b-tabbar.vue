<template>
  <view class="tabbarComp f_start">
    <view
      :class="['tabItem', 'f_col_center', { act: _.key === currentIndex }]"
      v-for="_ in tabs"
      :key="_.key"
      @click="go(_)"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <path :d="_.icon" />
      </svg>
      {{ _.label }}
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { tabItem } from './tabbar'

const props = defineProps<{ current: string }>()
const currentIndex = computed(() => props.current)
const tabs: tabItem[] = [
  {
    key: 'home',
    label: '首页',
    path: '/pages/home/index',
    icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'
  },
  { key: 'calendar', label: '日历', path: '/pages/calendar/index', icon: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4' },
  { key: 'shopping', label: '清单', path: '/pages/shopping/index', icon: 'M4 4h16v16H4z M8 10l2 2 4-5 M9 16h7' },
  {
    key: 'express',
    label: '快递',
    path: '/pages/express/index',
    icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9'
  }
]

function go(item: tabItem): void {
  const { key, path } = item
  if (key === getCurrent()) return
  uni.reLaunch({ url: path })
}
function getCurrent(): string {
  const pages = getCurrentPages()
  const route = pages[pages.length - 1]?.route ?? ''
  return tabs.find((t) => t.path.includes(route))?.key ?? ''
}
</script>

<style lang="scss" scoped>
.tabbarComp {
  width: 100vw;
  height: 120rpx;
  border-top: 1px solid var(--border);
  background: var(--card);
  padding: 0 4rpx;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;

  .tabItem {
    flex: 1;
    letter-spacing: 2rpx;
    color: var(--muted);
    font-size: 22rpx;
    font-weight: 300;
    &.act {
      color: var(--primary);
      font-size: 24rpx;
      font-weight: 900;
    }

    svg {
      width: 48rpx;
      height: 48rpx;
      margin-bottom: 4rpx;
    }
  }
}
</style>
