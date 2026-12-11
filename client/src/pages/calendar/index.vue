<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <view class="back" @click="prevMonth">‹</view>
        <text class="nav-title">{{ year }}年{{ month }}月</text>
        <view class="back" @click="nextMonth">›</view>
        <text class="nav-act" @click="goToday">今天</text>
      </view>

      <view class="cal card" style="padding: 10px">
        <view class="cal-grid">
          <text v-for="w in weekLabels" :key="w" class="wd">{{ w }}</text>
          <view
            v-for="(cell, i) in cells"
            :key="i"
            class="d"
            :class="{ sel: cell.date === selected, dim: cell.dim, empty: !cell.date }"
            @click="cell.date && (selected = cell.date)"
          >
            <text>{{ cell.day }}</text>
            <view v-if="cell.events.length" class="dots-row">
              <view v-for="e in cell.events.slice(0, 3)" :key="e.id" class="dot" :class="dotClass(e.type)"></view>
            </view>
          </view>
        </view>
      </view>

      <view class="sect">{{ dateLabel(selected) }} · {{ dayEvents.length }} 件事</view>
      <view class="card">
        <view v-for="(e, i) in dayEvents" :key="e.id" class="row event-row" :class="{ divider: i < dayEvents.length - 1 }">
          <text class="tag" :class="typeTagClass(e.type)">{{ e.type }}</text>
          <view class="grow">
            <view class="event-title">{{ e.title }}</view>
            <view class="small sub">
              {{ e.time ? e.time : '全天' }} · {{ e.assignee ? '指派：' + e.assignee : '全家' }} · 创建：{{ e.creator }}
            </view>
          </view>
        </view>
        <view v-if="dayEvents.length === 0" class="small empty">这一天没有安排</view>
      </view>

      <view class="small" style="text-align: center; padding: 8px" @click="toast('我的事件列表开发中')">
        我的事件：明天「交兴趣班学费」 查看全部 ›
      </view>

      <view class="float-btn" @click="toast('新建事件开发中')">+</view>
    </view>
    <tab-bar current="calendar" />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import TabBar from '@/components/tab-bar.vue'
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

<style scoped>
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
}
.wd {
  font-size: 11px;
  color: var(--muted);
  padding: 6px 0;
}
.d {
  aspect-ratio: 1;
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  padding: 4px 0;
  gap: 2px;
}
.d.empty {
  opacity: 0.3;
}
.d.dim {
  color: var(--muted);
  opacity: 0.45;
}
.d.sel {
  background: var(--primary);
  color: #fff;
}
.dots-row {
  display: flex;
  gap: 2px;
}
.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}
.dot.coral {
  background: #e05a4e;
}
.dot.amber {
  background: #b97f0e;
}
.dot.teal {
  background: #0f9d8f;
}
.dot.purple {
  background: #7a5ad0;
}
.dot.gray {
  background: var(--muted);
}
.d.sel .dot {
  background: #fff;
}
.event-row {
  margin-bottom: 10px;
}
.event-row:last-child {
  margin-bottom: 0;
}
.event-row.divider {
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}
.event-title {
  font-size: 14px;
  font-weight: 600;
}
.sub {
  margin-top: 2px;
}
.empty {
  text-align: center;
  padding: 10px 0;
}
</style>
