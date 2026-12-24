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

    <view class="addBtn f_center" @click="openAdd">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
      </svg>
    </view>

    <!-- 新建事件弹窗 -->
    <uni-popup ref="popupRef" type="bottom">
      <view class="popupWindow" @click.stop>
        <view class="title">新建事件</view>
        <b-form ref="eventFormRef" showName :formData="eventForm" />
        <button class="btn" @click="submitAdd">保存</button>
      </view>
    </uni-popup>
  </b-page>
</template>

<script setup lang="ts">
import BForm from '@/components/b-form/b-form.vue'
import { computed, reactive, ref } from 'vue'
import { events, eventTypes, family, typeTagClass, type FamilyEvent } from '@/mock'
import type { UniPopupInstance } from '@uni-helper/uni-ui-types'

// 注册新账号
const eventForm = [
  {
    value: 'title',
    name: '新事项',
    placeholder: '如：交兴趣班学费',
    rules: [{ required: true, errorMessage: '事项 不能为空' }]
  },
  {
    type: 'date',
    value: 'date',
    name: '日期',
    rules: [{ required: true, errorMessage: '日期 不能为空' }]
  },
  {
    value: 'time',
    name: '时间',
    placeholder: '如 18:00 或 上午，不填为全天',
    rules: [{ required: true, errorMessage: '事项 不能为空' }]
  },
  {
    type: 'selectShow',
    value: 'type',
    name: '类型',
    options: eventTypes,
    rules: [{ required: true, errorMessage: '类型 不能为空' }]
  },
  {
    type: 'selectShow',
    value: 'assignee',
    name: '指派给',
    options: [{ text: '全家', value: '全家' }].concat(
      family.members.map((_) => {
        return { text: _.name, value: _.name }
      })
    ),
    rules: [{ required: true, errorMessage: '指派 不能为空' }]
  }
]

const weekLabels = ['一', '二', '三', '四', '五', '六', '日']
const year = ref(2026)
const month = ref(12)
const selected = ref('2026-12-05')

// mock 的 events 是普通数组，直接 push 不会触发视图更新，这里用响应式副本
const allEvents = ref<FamilyEvent[]>([...events])

// 新建事件弹窗
const popupRef = ref<UniPopupInstance>()
const form = reactive<{
  title: string
  type: FamilyEvent['type']
  date: string
  time: string
  assignee: string
}>({
  title: '',
  type: '其他',
  date: '',
  time: '',
  assignee: ''
})

function openAdd() {
  form.title = ''
  form.type = '其他'
  form.date = selected.value
  form.time = ''
  form.assignee = ''
  popupRef.value?.open()
}

function onDateChange(e: { detail: { value: string } }) {
  form.date = e.detail.value
}

const eventFormRef = ref<InstanceType<typeof BForm>>()
async function submitAdd() {
  try {
    const formData = await eventFormRef.value?.validate()
    console.log('表单数据：', formData)

    allEvents.value.push({
      id: Date.now(),
      creator: '我',
      ...formData
    })

    // selected.value = form.date
    popupRef.value?.close()
    uni.showToast({ title: '已添加', icon: 'success' })
  } catch (error) {
    console.error('保存事项失败：', error)
  }

  // TODO: 对接 POST /api/client/events（校验邀请码内成员、类型枚举、date 格式）
}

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
    result.push({ day: d, date, dim: false, events: allEvents.value.filter((e) => e.date === date) })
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

const dayEvents = computed(() => allEvents.value.filter((e) => e.date === selected.value))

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
  padding-left: 30rpx;
  padding-right: 30rpx;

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
    position: fixed;
    right: 32rpx;
    bottom: 200rpx;
  }
}
</style>
