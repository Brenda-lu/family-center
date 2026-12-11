<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="row header">
        <view class="avatar">卢</view>
        <view class="grow">
          <view class="hello">早上好，美美</view>
          <view class="small">小卢家 · 3 位成员</view>
        </view>
        <text class="tag t-gray" @click="goFamily">设置</text>
      </view>

      <view class="card express-card" @click="goExpress">
        <view class="row">
          <view class="grow">
            <view class="express-num">待取快递 {{ pendingCount }} 件</view>
            <view class="express-sub">菜鸟驿站 · 8-3-1002 等</view>
          </view>
          <text class="btn sm">去取件</text>
        </view>
      </view>

      <view class="card">
        <view class="card-t">
          <text class="tt">今明两天</text>
          <text class="more" @click="goCalendar">全部 ›</text>
        </view>
        <view v-for="e in recentEvents" :key="e.id" class="row event-row">
          <text class="tag" :class="typeTagClass(e.type)">{{ e.type }}</text>
          <view class="grow">
            <view class="event-title">{{ e.title }}</view>
            <view class="small">{{ e.time ? e.time : '全天' }} · {{ e.assignee ? '指派：' + e.assignee : '全家' }}</view>
          </view>
        </view>
      </view>

      <view class="card" @click="goShopping">
        <view class="card-t">
          <text class="tt">采购清单</text>
          <text class="more">未勾 {{ undoneCount }} 件 ›</text>
        </view>
        <view v-for="item in shoppingPreview" :key="item.id" class="row item-row">
          <view class="check" :class="{ done: item.done }"></view>
          <view class="grow" :class="{ strikethrough: item.done }">
            <view class="small" :class="{ doneText: item.done }">{{ item.name }}</view>
          </view>
        </view>
      </view>

      <view class="card" @click="goDishes">
        <view class="card-t">
          <text class="tt">今日推荐</text>
          <text class="more">›</text>
        </view>
        <view class="row">
          <view class="grow">
            <view class="event-title">番茄炒蛋</view>
            <view class="small">冰箱缺 0 种食材</view>
          </view>
          <text class="tag t-green">匹配 100%</text>
        </view>
      </view>
    </view>
    <tab-bar current="home" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import TabBar from '@/components/tab-bar.vue'
import { expressRecords, events, shoppingItems, typeTagClass } from '@/mock'

const pendingCount = computed(() => expressRecords.filter((r) => !r.taken).length)
const undoneCount = computed(() => shoppingItems.filter((i) => !i.done).length)
const recentEvents = computed(() => events.filter((e) => e.date === '2026-12-11' || e.date === '2026-12-12'))
const shoppingPreview = computed(() => shoppingItems.slice(0, 2))

function goFamily() {
  uni.navigateTo({ url: '/pages/family/index' })
}
function goExpress() {
  uni.reLaunch({ url: '/pages/express/index' })
}
function goCalendar() {
  uni.reLaunch({ url: '/pages/calendar/index' })
}
function goShopping() {
  uni.reLaunch({ url: '/pages/shopping/index' })
}
function goDishes() {
  uni.reLaunch({ url: '/pages/dishes/index' })
}
</script>

<style scoped>
.header {
  padding: 6px 4px 14px;
}
.hello {
  font-size: 16px;
  font-weight: 600;
}
.express-card {
  background: var(--primary-bg);
  border-color: var(--primary);
}
.express-num {
  font-size: 13px;
  font-weight: 600;
  color: var(--primary);
}
.express-sub {
  font-size: 12px;
  color: var(--primary);
  opacity: 0.75;
  margin-top: 3px;
}
.event-row {
  margin-bottom: 10px;
}
.event-row:last-child {
  margin-bottom: 0;
}
.event-title {
  font-size: 13px;
}
.item-row {
  margin-bottom: 8px;
}
.strikethrough {
  text-decoration: line-through;
  opacity: 0.55;
}
.doneText {
  text-decoration: line-through;
  opacity: 0.55;
}
</style>
