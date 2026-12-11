<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <text class="nav-title">快递</text>
        <text class="nav-act" @click="toast('已取记录开发中')">已取 {{ takenCount }} ›</text>
      </view>

      <view class="sect">今天 · {{ todayPending.length }} 件待取</view>
      <view v-for="r in todayPending" :key="r.id" class="card">
        <view class="row" style="margin-bottom: 8px">
          <view class="avatar s">{{ r.member[0] }}</view>
          <text class="small">{{ r.member }} · {{ r.time }} {{ r.source === 'OCR' ? '识别' : '粘贴短信' }}</text>
          <text class="tag" :class="r.ocrStatus === 'ok' ? 't-green' : 't-amber'" style="margin-left: auto">
            {{ r.ocrStatus === 'ok' ? '识别成功' : '待核对' }}
          </text>
        </view>
        <view class="code">{{ r.code }}</view>
        <view class="small" style="margin-top: 5px">{{ r.location }}</view>
        <view class="row" style="margin-top: 10px">
          <text class="tag t-gray">{{ r.carrier }}</text>
          <text v-if="r.ocrStatus === 'ok'" class="small swipe-hint">左滑标记已取 ›</text>
          <text v-else class="tag t-blue" @click="openReview(r)">去核对</text>
        </view>
      </view>

      <view v-if="takenList.length" class="sect">已取</view>
      <view v-for="r in takenList" :key="r.id" class="card dim">
        <view class="row">
          <view class="avatar s">{{ r.member[0] }}</view>
          <text class="small">{{ r.member }} · 已取</text>
          <text class="tag t-gray" style="margin-left: auto">{{ r.code }}</text>
        </view>
      </view>

      <view class="row" style="gap: 10px; margin-top: 6px">
        <button class="btn ghost grow" style="font-size: 13px" @click="openImport('OCR')">拍照 / 截图识别</button>
        <button class="btn ghost grow" style="font-size: 13px" @click="openImport('粘贴')">粘贴短信</button>
      </view>
    </view>

    <view v-if="showImport" class="mask" @click="showImport = false">
      <view class="popup" @click.stop>
        <view class="popup-title">识别结果确认</view>
        <view class="hero"><text class="small">{{ source === 'OCR' ? '快递截图预览（原图已保存）' : '已解析粘贴的短信正文' }}</text></view>
        <view class="card">
          <view class="card-t">
            <text class="tt">识别到 {{ parsed.length }} 个取件码</text>
            <text class="tag t-amber">1 项待核对</text>
          </view>
          <view v-for="(p, i) in parsed" :key="i" class="row parsed-row" :class="{ divider: i < parsed.length - 1 }">
            <view class="grow">
              <view class="code parsed-code">{{ p.code }}</view>
              <input v-if="p.needsReview" v-model="p.location" class="mini-input" />
              <view v-else class="small" style="margin-top: 2px">{{ p.location }}</view>
            </view>
            <text class="tag" :class="p.needsReview ? 't-amber' : 't-green'">{{ p.needsReview ? '修改' : '确定' }}</text>
          </view>
        </view>
        <button class="btn" @click="confirmImport">确认入库（{{ parsed.length }} 件）</button>
        <button class="btn ghost" style="margin-top: 10px" @click="showImport = false">重新识别 / 手动补充</button>
      </view>
    </view>

    <tab-bar current="express" />
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import TabBar from '@/components/tab-bar.vue'
import { expressRecords, type ExpressRecord } from '@/mock'

const showImport = ref(false)
const source = ref<'OCR' | '粘贴'>('OCR')
const parsed = reactive<{ code: string; location: string; carrier: string; needsReview: boolean }[]>([])

const todayPending = computed(() => expressRecords.filter((r) => r.dateLabel === 'today' && !r.taken))
const takenList = computed(() => expressRecords.filter((r) => r.taken))
const takenCount = computed(() => takenList.value.length)

function openImport(type: 'OCR' | '粘贴') {
  source.value = type
  // TODO: 对接 /api/client/express/ocr（上传图片 → tesseract.js 识别 → 解析器返回候选）或 /api/client/express/parse（粘贴文本）
  parsed.splice(
    0,
    parsed.length,
    { code: '8-3-1002', location: '菜鸟驿站 · 丰巢 3 号柜', carrier: '中通', needsReview: false },
    { code: '6-2-3307', location: '妈妈驿站', carrier: '申通', needsReview: true }
  )
  showImport.value = true
}

function confirmImport() {
  for (const p of parsed) {
    const record: ExpressRecord = {
      id: Date.now() + Math.floor(Math.random() * 100),
      member: '我',
      time: '刚刚',
      dateLabel: 'today',
      code: p.code,
      location: p.location,
      carrier: p.carrier,
      source: source.value,
      ocrStatus: p.needsReview ? 'needs_review' : 'ok',
      taken: false
    }
    expressRecords.unshift(record)
  }
  showImport.value = false
  uni.showToast({ title: '已入库（mock）', icon: 'none' })
}

function openReview(r: ExpressRecord) {
  openImport(r.source)
}

function toast(msg: string) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style scoped>
.swipe-hint {
  margin-left: auto;
}
.dim {
  opacity: 0.55;
}
.mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 99;
  display: flex;
  align-items: flex-end;
}
.popup {
  width: 100%;
  background: var(--bg);
  border-radius: 20px 20px 0 0;
  padding: 18px 16px 24px;
  box-sizing: border-box;
}
.popup-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
}
.hero {
  height: 150px;
  border-radius: 14px;
  background: var(--secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}
.parsed-row {
  padding: 8px 0;
}
.parsed-row.divider {
  border-bottom: 1px solid var(--border);
}
.parsed-code {
  font-size: 16px;
}
.mini-input {
  margin-top: 4px;
  padding: 6px 10px;
  background: var(--secondary);
  border-radius: 8px;
  font-size: 12px;
}
</style>
