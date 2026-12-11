<template>
  <view class="tabbar">
    <view
      v-for="tab in tabs"
      :key="tab.key"
      class="tab"
      :class="{ on: tab.key === current }"
      @click="go(tab.key, tab.path)"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <path :d="tab.icon" />
      </svg>
      <text>{{ tab.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{ current: string }>()

const tabs = [
  { key: 'home', label: '首页', path: '/pages/home/index', icon: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' },
  { key: 'dishes', label: '菜谱', path: '/pages/dishes/index', icon: 'M4 4h13a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z M8 8h8 M8 12h8' },
  { key: 'shopping', label: '清单', path: '/pages/shopping/index', icon: 'M4 4h16v16H4z M8 10l2 2 4-5 M9 16h7' },
  { key: 'express', label: '快递', path: '/pages/express/index', icon: 'M12 3l8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5 M12 12v9' },
  { key: 'calendar', label: '日历', path: '/pages/calendar/index', icon: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4' }
]

function go(key: string, path: string) {
  if (key === getCurrent()) return
  uni.reLaunch({ url: path })
}

function getCurrent(): string {
  const pages = getCurrentPages()
  const route = pages[pages.length - 1]?.route ?? ''
  return tabs.find((t) => t.path.includes(route))?.key ?? ''
}
</script>

<style scoped>
.tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  border-top: 1px solid var(--border);
  background: var(--card);
  padding: 8px 4px 14px;
}
.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 10px;
  color: var(--muted);
}
.tab.on {
  color: var(--primary);
}
.tab svg {
  width: 21px;
  height: 21px;
}
</style>
