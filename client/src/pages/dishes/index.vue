<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <text class="nav-title">菜谱</text>
        <text class="nav-act" :class="{ dim: !matchMode }" @click="matchMode = !matchMode">
          冰箱匹配{{ matchMode ? ' · 开' : '' }}
        </text>
      </view>
      <view class="input-box"><input v-model="keyword" placeholder="搜索菜名 / 食材" /></view>
      <view class="chips">
        <text
          v-for="c in categories"
          :key="c"
          class="chip"
          :class="{ on: activeCategory === c }"
          @click="activeCategory = c"
        >
          {{ c }}
        </text>
      </view>

      <view v-for="d in list" :key="d.id" class="card" @click="goDetail(d.id)">
        <view class="row">
          <view class="grow">
            <view class="dish-name">{{ d.name }}</view>
            <view class="small meta">{{ d.category }} · {{ d.minutes }} 分钟 · {{ d.difficulty }}</view>
            <view class="small meta">
              {{ matchMode && d.missing.length ? '缺：' + d.missing.join(' · ') : d.ingredients.map((i) => i.name).join(' · ') }}
            </view>
          </view>
          <text v-if="matchMode" class="tag" :class="missingTagClass(d.missing.length)">
            {{ d.missing.length === 0 ? '缺 0 种' : '缺 ' + d.missing.length + ' 种' }}
          </text>
        </view>
      </view>
      <view v-if="list.length === 0" class="empty small">没有匹配的菜谱</view>
    </view>
    <tab-bar current="dishes" />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import TabBar from '@/components/tab-bar.vue'
import { dishes, missingTagClass } from '@/mock'

const categories = ['全部', '家常菜', '素菜', '荤菜', '快手 · 15分钟', '低难度']
const keyword = ref('')
const activeCategory = ref('全部')
const matchMode = ref(true)

const list = computed(() => {
  let result = dishes
  if (activeCategory.value === '低难度') result = result.filter((d) => d.difficulty === '简单')
  else if (activeCategory.value === '快手 · 15分钟') result = result.filter((d) => d.minutes <= 15)
  else if (activeCategory.value !== '全部') result = result.filter((d) => d.category === activeCategory.value)
  if (keyword.value) {
    const kw = keyword.value
    result = result.filter((d) => d.name.includes(kw) || d.ingredients.some((i) => i.name.includes(kw)))
  }
  if (matchMode.value) result = [...result].sort((a, b) => a.missing.length - b.missing.length)
  return result
})

function goDetail(id: number) {
  uni.navigateTo({ url: '/pages/dishes/detail?id=' + id })
}
</script>

<style scoped>
.chips {
  margin-bottom: 10px;
}
.dish-name {
  font-size: 14px;
  font-weight: 600;
}
.meta {
  margin-top: 3px;
}
.dim {
  opacity: 0.6;
}
.empty {
  text-align: center;
  padding: 40px 0;
}
</style>
