<template>
  <b-page index="home" class="homePage">
    <!-- 个人信息 -->
    <view class="header f_between">
      <view class="f_start">
        <view class="avatar">{{ userStore.userInfo?.username?.charAt(0) ?? '' }}</view>
        <view class="desc">
          <view class="hello">{{ getGreeting() }}，{{ userStore.userInfo?.username }}</view>
          <view class="hint">{{ userStore.familyInfo?.name }} · {{ userStore.familyInfo?.member_count }} 位成员</view>
        </view>
      </view>

      <text class="tag gray" @click="goFamily">设置</text>
    </view>

    <!-- 取快递 -->
    <view class="card express_card f_between" @click="goExpress">
      <view>
        <view class="num">待取快递 {{ pendingCount }} 件</view>
        <view class="hint">菜鸟驿站 · 8-3-1002 等</view>
      </view>
      <text class="btn sm">去取件</text>
    </view>

    <!-- 日历 -->
    <view class="card calendar_card">
      <view class="c_top f_between">
        <text>今明两天</text>
        <text @click="goCalendar">全部 ›</text>
      </view>

      <view class="event f_start" v-for="_ in recentEvents" :key="_.id">
        <text class="tag" :class="typeTagClass(_.type)">{{ _.type }}</text>
        <view>
          <view class="e_title">{{ _.title }}</view>
          <view class="hint"> {{ _.time ? _.time : '全天' }} · {{ _.assignee ? '指派：' + _.assignee : '全家' }} </view>
        </view>
      </view>
    </view>

    <!-- 清单 -->
    <view class="card list_card" @click="goShopping">
      <view class="c_top f_between">
        <text>采购清单</text>
        <text>未勾 {{ undoneCount }} 件 ›</text>
      </view>
      <view class="listItem f_start" v-for="item in shoppingPreview" :key="item.id">
        <view class="check" :class="{ done: item.done }"></view>
        <view class="content" :class="{ doneLine: item.done }">{{ item.name }} </view>
      </view>
    </view>
  </b-page>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { expressRecords, events, shoppingItems, typeTagClass } from '@/mock'

const userStore = useUserStore()
userStore.getUserAction() // 获取当前用户的家庭信息
function getGreeting(): string {
  const hour = new Date().getHours()

  if (hour >= 5 && hour < 11) return '早上好'
  if (hour >= 11 && hour < 13) return '中午好'
  if (hour >= 13 && hour < 18) return '下午好'
  if (hour >= 18 && hour < 23) return '晚上好'
  return '夜深了'
}

const pendingCount = computed(() => expressRecords.filter((r) => !r.taken).length)
const undoneCount = computed(() => shoppingItems.filter((i) => !i.done).length)
const recentEvents = computed(() => events.filter((e) => e.date === '2026-12-11' || e.date === '2026-12-12'))
const shoppingPreview = computed(() => shoppingItems.slice(0, 2))

function goFamily() {
  uni.navigateTo({ url: '/pages/home/family' })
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
</script>

<style lang="scss" scoped>
.homePage {
  padding-left: 30rpx;
  padding-right: 30rpx;

  // 个人信息
  .header {
    padding: 40rpx 0;

    .avatar {
      width: 80rpx;
      height: 80rpx;
      font-size: 32rpx;
      font-weight: 900;
    }

    .desc {
      margin-left: 4rpx;
      .hello {
        font-size: 34rpx;
        font-weight: 600;
        margin-bottom: 6rpx;
      }
    }
  }

  // 取快递
  .express_card {
    background: var(--primary-bg);
    border-color: var(--primary);

    .num {
      font-size: 28rpx;
      font-weight: 600;
      color: var(--primary);
    }

    .hint {
      opacity: 0.75;
      margin-top: 6rpx;
    }
  }

  // 日历
  .calendar_card {
    .event {
      margin-top: 20rpx;

      .tag {
        margin-right: 20rpx;
      }

      .e_title {
        font-size: 26rpx;
        margin-bottom: 2rpx;
      }
    }
  }

  // 清单
  .list_card {
    .listItem {
      margin-top: 26rpx;

      .content {
        font-size: 28rpx;
        line-height: 40rpx;
        margin-left: 20rpx;

        &.doneLine {
          text-decoration: line-through;
          opacity: 0.55;
        }
      }
    }
  }
}
</style>
