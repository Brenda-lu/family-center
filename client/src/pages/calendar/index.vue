<template>
  <b-page index="calendar" class="calendarPage">
    <view class="tabsNavbar f_between">
      <view class="f_start">
        <view class="back f_center" @click="prevMonth">‹</view>
        {{ year }}年 {{ month }}月
        <view class="back f_center" @click="nextMonth">›</view>
      </view>

      <text @click="goToday">回到今天</text>
    </view>

    <view class="card calCard" style="padding: 10px">
      <text class="weekend" v-for="w in weekLabels" :key="w">{{ w }}</text>
      <view
        :class="['day', 'f_col_center', { select: cell.date === selected, invalid: cell.dim, empty: !cell.date }]"
        v-for="(cell, i) in cells"
        :key="i"
        @click="cell.date && (selected = cell.date)"
      >
        <text>{{ cell.day }}</text>
        <view v-if="cell.events.length" class="dots f_start">
          <view class="dot" :class="dotClass(e.type)" v-for="e in cell.events.slice(0, 3)" :key="e.id" />
        </view>
      </view>
    </view>

    <block v-if="dayEvents.length">
      <view class="sectTitle">{{ dateLabel(selected) }} · {{ dayEvents.length }} 件事</view>
      <view class="card eventCard">
        <view
          :class="['eventItem', 'f_start', { divider: i < dayEvents.length - 1 }]"
          v-for="(e, i) in dayEvents"
          :key="e.id"
        >
          <text class="tag" :class="typeTagClass(e.type)">{{ e.type }}</text>
          <view class="f_col_start">
            <view class="itemTitle">{{ e.title }}</view>
            <view class="hint">
              {{ e.time ? e.time : '全天' }} · {{ e.assignee ? '指派：' + e.assignee : '全家' }} · 创建：{{ e.creator }}
            </view>
          </view>
        </view>
      </view>
    </block>

    <view class="addBtn f_center" @click="toast('新建事件开发中')">+</view>
  </b-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { events, typeTagClass, type FamilyEvent } from '@/mock'

const weekLabels = ['一', '二', '三', '四', '五', '六', '日']
const year = ref(2026)
const month = ref(12)
const selected = ref('2026-12-05')

interface Cell {
  day: number | string
  date: string
  dim: boolean
  events: FamilyEvent[]
}

const cells = computed<Cell[]>(() => {
  const result: Cell[] = []
  const first = new Date(year.value, month.value - 1, 1)
  const daysInMonth = new Date(year.value, month.value, 0).getDate()
  const offset = (first.getDay() + 6) % 7
  const daysPrev = new Date(year.value, month.value - 1, 0).getDate()
  for (let i = 0; i < offset; i++) {
    const d = daysPrev - offset + 1 + i
    result.push({ day: d, date: fmt(year.value, month.value - 1, d), dim: true, events: [] })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const date = fmt(year.value, month.value, d)
    result.push({ day: d, date, dim: false, events: events.filter((e) => e.date === date) })
  }
  let nextDay = 1
  while (result.length % 7 !== 0) {
    result.push({ day: nextDay, date: fmt(year.value, month.value + 1, nextDay), dim: true, events: [] })
    nextDay++
  }
  return result
})

function fmt(y: number, m: number, d: number): string {
  const mm = ((m - 1 + 12) % 12) + 1
  const yy = m < 1 ? y - 1 : m > 12 ? y + 1 : y
  return `${yy}-${String(mm).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

function dotClass(type: FamilyEvent['type']): string {
  const map: Record<FamilyEvent['type'], string> = {
    聚餐: 'coral',
    孩子: 'amber',
    家务: 'teal',
    医疗: 'purple',
    出行: 'gray',
    其他: 'gray'
  }
  return map[type]
}

const dayEvents = computed(() => events.filter((e) => e.date === selected.value))

function dateLabel(date: string): string {
  const d = new Date(date)
  const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()]
  return `${d.getMonth() + 1}月${d.getDate()}日 · ${week}`
}

function prevMonth() {
  month.value -= 1
  if (month.value < 1) {
    month.value = 12
    year.value -= 1
  }
}
function nextMonth() {
  month.value += 1
  if (month.value > 12) {
    month.value = 1
    year.value += 1
  }
}
function goToday() {
  year.value = 2026
  month.value = 12
  selected.value = '2026-12-11'
}

function toast(msg: string) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style lang="scss" scoped>
.calendarPage {
  padding: 0 30rpx 40rpx;

  .calCard {
    padding: 20rpx;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4rpx;
    text-align: center;

    .weekend {
      font-size: 22rpx;
      color: var(--muted);
      padding: 12rpx 0;
    }
    .day {
      aspect-ratio: 1;
      border-radius: 9px;
      font-size: 26rpx;
      padding: 8rpx 0;
      gap: 4rpx;

      .dots {
        gap: 4rpx;

        .dot {
          width: 10rpx;
          height: 10rpx;
          border-radius: 50%;
          &.coral {
            background: #e05a4e;
          }
          &.amber {
            background: #b97f0e;
          }
          &.teal {
            background: #0f9d8f;
          }
          &.purple {
            background: #7a5ad0;
          }
          &.gray {
            background: var(--muted);
          }
        }
      }

      &.select {
        background: var(--primary);
        color: #fff;

        .dot {
          background: #fff !important;
        }
      }
      &.empty {
        opacity: 0.3;
      }
      &.invalid {
        color: var(--muted);
        opacity: 0.45;
      }
    }
  }

  .eventCard {
    .eventItem {
      margin-bottom: 20rpx;
      &.divider {
        padding-bottom: 10px;
        border-bottom: 1rpx solid var(--border);
      }

      &:last-child {
        margin-bottom: 0;
      }

      .tag {
        margin-right: 26rpx;
      }

      .itemTitle {
        font-size: 30rpx;
        font-weight: 600;
        margin-bottom: 4rpx;
      }
    }
  }

  .addBtn {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    background: var(--primary);
    color: #fff;
    font-size: 50rpx;
    position: fixed;
    right: 32rpx;
    bottom: 200rpx;
  }
}
</style>
