<template>
  <b-page index="express" class="expressPage">
    <view class="tabsNavbar">取快递</view>

    <!-- 今天待取 -->
    <block v-if="todayPending.length">
      <view class="sectTitle f_between">
        今天 · {{ todayPending.length }} 件待取
        <text>左滑已取</text>
      </view>
      <view class="card todayCard" v-for="r in todayPending" :key="r.id">
        <view class="personDesc f_between">
          <view class="f_start">
            <view class="avatar f_center">{{ r.member[0] }}</view>
            <text class="hint">{{ r.member }} · {{ r.time }} {{ r.source === 'OCR' ? '识别' : '粘贴短信' }}</text>
          </view>

          <text class="tag" :class="r.ocrStatus === 'ok' ? 'green' : 'amber'">
            {{ r.ocrStatus === 'ok' ? '识别成功' : '待核对' }}
          </text>
        </view>

        <view class="expressDesc">
          <view class="code">{{ r.code }}</view>
          <view class="hint">{{ r.location }}</view>
        </view>
      </view>
    </block>

    <!-- 已取件 -->
    <block v-if="takenList.length">
      <view class="sectTitle">已取</view>
      <view class="card todayCard doneCard" v-for="r in takenList" :key="r.id">
        <view class="personDesc f_between">
          <view class="f_start">
            <view class="avatar f_center">{{ r.member[0] }}</view>
            <text class="hint">{{ r.member }} · 已取</text>
          </view>
          <text class="tag gray">{{ r.code }}</text>
        </view>
      </view>
    </block>

    <!-- 按钮 -->
    <view class="btnGroup f_between">
      <button class="btn ghost" @click="openImport('OCR')">拍照 / 截图识别</button>
      <button class="btn ghost" @click="openImport('粘贴')">粘贴短信</button>
    </view>

    <uni-popup ref="popupRef" type="bottom">
      <view class="popupWindow" @click.stop>
        <view class="title">识别结果确认</view>
        <view class="hero f_center">
          <text class="hint">{{ source === 'OCR' ? '快递截图预览（原图已保存）' : '已解析粘贴的短信正文' }}</text>
        </view>
        <view class="card">
          <view class="c_top f_between">
            <text>识别到 {{ parsed.length }} 个取件码</text>
            <view class="tag amber">1 项待核对</view>
          </view>

          <view
            :class="['c_content', 'f_between', { divider: i < parsed.length - 1 }]"
            v-for="(p, i) in parsed"
            :key="i"
          >
            <view class="f_col_start">
              <view class="code">{{ p.code }}</view>

              <input v-model="p.location" v-if="p.needsReview" />
              <view class="hint" v-else>{{ p.location }}</view>
            </view>

            <text class="tag" :class="p.needsReview ? 'amber' : 'green'">
              {{ p.needsReview ? '修改' : '确定' }}
            </text>
          </view>
        </view>

        <button class="btn" @click="confirmImport">确认入库（{{ parsed.length }} 件）</button>
        <button class="btn ghost" style="margin-top: 10px" @click="popupRef?.close()">重新识别 / 手动补充</button>
      </view>
    </uni-popup>
  </b-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { expressRecords, type ExpressRecord } from '@/mock'
import type { UniPopupInstance } from '@uni-helper/uni-ui-types'

const source = ref<'OCR' | '粘贴'>('OCR')
const parsed = reactive<{ code: string; location: string; carrier: string; needsReview: boolean }[]>([])

const todayPending = computed(() => expressRecords.filter((r) => r.dateLabel === 'today' && !r.taken))
const takenList = computed(() => expressRecords.filter((r) => r.taken))

const popupRef = ref<UniPopupInstance>()
function openImport(type: 'OCR' | '粘贴') {
  source.value = type
  // TODO: 对接 /api/client/express/ocr（上传图片 → tesseract.js 识别 → 解析器返回候选）或 /api/client/express/parse（粘贴文本）
  parsed.splice(
    0,
    parsed.length,
    { code: '8-3-1002', location: '菜鸟驿站 · 丰巢 3 号柜', carrier: '中通', needsReview: false },
    { code: '6-2-3307', location: '妈妈驿站', carrier: '申通', needsReview: true }
  )
  popupRef.value?.open()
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
  popupRef.value?.close()
  uni.showToast({ title: '已入库（mock）', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.code {
  font-family: ui-monospace, Menlo, monospace;
  font-size: 44rpx;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 8rpx;
}

.expressPage {
  padding: 0 30rpx 40rpx;

  .todayCard {
    .personDesc {
      .avatar {
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        background: var(--primary-bg);
        color: var(--primary);
        font-size: 24rpx;
        font-weight: 600;
        margin-right: 20rpx;
      }
      .hint {
        font-size: 26rpx;
      }
    }

    .expressDesc {
      margin: 24rpx 0 4rpx 0;
    }

    &.doneCard {
      opacity: 0.55;
    }
  }

  .btnGroup {
    margin-top: 20rpx;
    .btn {
      font-size: 26rpx;
      padding-top: 10rpx;
      padding-bottom: 10rpx;

      &:nth-child(1) {
        margin-right: 30rpx;
      }
    }
  }
}

.popupWindow {
  width: 100%;
  background: #fff;
  border-radius: 40rpx 40rpx 0 0;
  padding: 36rpx 32rpx 48rpx;

  .title {
    font-size: 32rpx;
    font-weight: 600;
    margin-bottom: 24rpx;
  }

  .hero {
    height: 300rpx;
    border-radius: 28rpx;
    background: var(--secondary);
    margin-bottom: 28rpx;
  }

  .card {
    .c_content {
      padding: 16rpx 0;
      margin-top: 20rpx;

      &.divider {
        border-bottom: 1px solid var(--border);
      }

      .code {
        font-size: 36rpx;
      }

      input {
        padding: 12rpx 20rpx;
        background: var(--secondary);
        border-radius: 16rpx;
        font-size: 24rpx;
      }
    }
  }
}
</style>
