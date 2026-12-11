<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <view class="back" @click="goBack">‹</view>
        <text class="nav-title">{{ dish?.name }}</text>
        <text class="nav-act" @click="toast('分享功能开发中')">分享</text>
      </view>

      <view class="hero">
        <text class="small">菜品图</text>
      </view>

      <view class="row" style="margin-bottom: 14px; flex-wrap: wrap; gap: 8px">
        <text class="tag t-blue">{{ dish?.category }}</text>
        <text class="tag t-gray">{{ dish?.minutes }} 分钟</text>
        <text class="tag t-gray">{{ dish?.difficulty }}难度</text>
      </view>

      <view class="sect">用料 · {{ dish?.ingredients.length }} 种</view>
      <view class="card" style="padding: 6px 14px">
        <view v-for="(item, i) in dish?.ingredients" :key="i" class="row ing-row" :class="{ divider: i < (dish?.ingredients.length ?? 0) - 1 }">
          <view class="grow ing-name">{{ item.name }}</view>
          <text class="small">{{ item.amount }}</text>
          <text class="tag" :class="has(item.name) ? 't-green' : 't-amber'">{{ has(item.name) ? '冰箱有' : '缺' }}</text>
        </view>
      </view>

      <view class="sect">步骤 · {{ dish?.steps.length }} 步</view>
      <view v-for="(s, i) in dish?.steps" :key="i" class="step">
        <view class="step-n">{{ i + 1 }}</view>
        <view class="step-text">{{ s }}</view>
      </view>

      <button class="btn ghost" style="margin-top: 10px" @click="addMissing">
        把缺失食材加入采购清单（{{ missingCount }} 种）
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { dishes, fridgeTags } from '@/mock'

const dish = ref<(typeof dishes)[number] | null>(null)

onLoad((options) => {
  const id = Number(options?.id ?? 0)
  dish.value = dishes.find((d) => d.id === id) ?? dishes[0]
})

const missingCount = computed(() => dish.value?.ingredients.filter((i) => !has(i.name)).length ?? 0)

function has(name: string): boolean {
  return fridgeTags.some((t) => t.name.startsWith(name.slice(0, 2)))
}

function addMissing() {
  if (missingCount.value === 0) {
    uni.showToast({ title: '食材齐全，不需要采购', icon: 'none' })
    return
  }
  // TODO: 对接 /api/client/shopping/items（食材合并去重，同食材以清单已有数量为准）
  uni.showToast({ title: `已加入 ${missingCount.value} 种食材（mock）`, icon: 'none' })
}

function goBack() {
  uni.navigateBack()
}

function toast(msg: string) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style scoped>
.hero {
  height: 120px;
  border-radius: 14px;
  background: var(--secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}
.ing-row {
  padding: 9px 0;
}
.ing-row.divider {
  border-bottom: 1px solid var(--border);
}
.ing-name {
  font-size: 13px;
}
.step {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}
.step-n {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--primary-bg);
  color: var(--primary);
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  margin-top: 1px;
}
.step-text {
  font-size: 13px;
  line-height: 1.6;
}
</style>
