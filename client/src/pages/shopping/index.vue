<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <text class="nav-title">采购清单</text>
        <text class="nav-act" @click="clearDone">清空已完成</text>
      </view>

      <view v-if="showConflict" class="warn-box" @click="refresh">
        清单内容有更新（妈妈刚修改），点击刷新后可继续编辑
      </view>

      <view class="sect">未采购 · {{ undone.length }} 件</view>
      <view class="card" style="padding: 4px 14px">
        <view v-for="item in undone" :key="item.id" class="row item-row" :class="{ divider: item.id !== undone[undone.length - 1].id }">
          <view class="check" @click="toggle(item)"></view>
          <view class="grow">
            <view class="item-name">{{ item.name }}</view>
            <view class="small sub">{{ item.from }} · {{ item.owner }}</view>
          </view>
          <text class="tag t-gray">{{ item.group }}</text>
        </view>
        <view v-if="undone.length === 0" class="small empty">都买完了</view>
      </view>

      <view class="sect">已采购 · {{ done.length }} 件</view>
      <view class="card" style="padding: 4px 14px">
        <view v-for="item in done" :key="item.id" class="row item-row" :class="{ divider: item.id !== done[done.length - 1].id }">
          <view class="check done" @click="toggle(item)"></view>
          <view class="grow">
            <view class="item-name strikethrough">{{ item.name }}</view>
          </view>
          <text class="small">{{ item.owner }}</text>
        </view>
        <view v-if="done.length === 0" class="small empty">还没有已采购的条目</view>
      </view>
    </view>
    <tab-bar current="shopping" />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import TabBar from '@/components/tab-bar.vue'
import { shoppingItems, type ShoppingItem } from '@/mock'

const showConflict = ref(true)

const undone = computed(() => shoppingItems.filter((i) => !i.done))
const done = computed(() => shoppingItems.filter((i) => i.done))

function toggle(item: ShoppingItem) {
  // TODO: 对接 /api/client/shopping/items（携带 version，服务端锁行校验，冲突返回 409）
  item.done = !item.done
}

function refresh() {
  showConflict.value = false
  uni.showToast({ title: '已刷新（mock）', icon: 'none' })
}

function clearDone() {
  const idxList = shoppingItems.map((i, idx) => (i.done ? idx : -1)).filter((i) => i >= 0)
  for (let i = idxList.length - 1; i >= 0; i--) shoppingItems.splice(idxList[i], 1)
}
</script>

<style scoped>
.warn-box {
  background: rgba(185, 127, 14, 0.14);
  border-radius: 10px;
  padding: 8px 10px;
  font-size: 12px;
  color: #b97f0e;
  margin-bottom: 12px;
}
.item-row {
  padding: 11px 0;
}
.item-row.divider {
  border-bottom: 1px solid var(--border);
}
.item-name {
  font-size: 14px;
}
.sub {
  margin-top: 2px;
}
.strikethrough {
  text-decoration: line-through;
  opacity: 0.55;
}
.empty {
  padding: 12px 0;
}
</style>
