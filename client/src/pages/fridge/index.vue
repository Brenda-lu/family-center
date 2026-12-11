<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <view class="back" @click="goBack">‹</view>
        <text class="nav-title">冰箱</text>
      </view>
      <view class="small note">家庭共享食材池 · 全家共同维护，菜谱匹配以此为准</view>

      <view v-for="g in groups" :key="g" class="card">
        <view class="card-t">
          <text class="tt">{{ g }}</text>
          <text class="more">{{ groupTags(g).length }} 项</text>
        </view>
        <view class="chips">
          <text v-for="t in groupTags(g)" :key="t.id" class="chip" @click="removeTag(t)">
            {{ t.name }} ×
          </text>
        </view>
      </view>

      <view class="input-box">
        <input v-model="newTag" placeholder="+ 添加食材，如「排骨 500g」" @confirm="addTag" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { fridgeTags, type FridgeTag } from '@/mock'

const newTag = ref('')

const groups = computed(() => [...new Set(fridgeTags.map((t) => t.group))])

function groupTags(group: string): FridgeTag[] {
  return fridgeTags.filter((t) => t.group === group)
}

function addTag() {
  const name = newTag.value.trim()
  if (!name) return
  // TODO: 对接 /api/client/fridge/tags
  fridgeTags.push({ id: Date.now(), group: '调料干货', name })
  newTag.value = ''
  uni.showToast({ title: '已添加（mock）', icon: 'none' })
}

function removeTag(tag: FridgeTag) {
  const idx = fridgeTags.findIndex((t) => t.id === tag.id)
  if (idx >= 0) fridgeTags.splice(idx, 1)
}

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped>
.note {
  padding: 0 4px 12px;
}
</style>
