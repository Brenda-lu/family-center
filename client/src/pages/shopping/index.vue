<template>
  <b-page index="shopping" class="shoppingPage">
    <view class="nav f_between">
      采购清单
      <text @click="clearDone">清空已完成</text>
    </view>

    <view class="warnTips" @click="refresh" v-if="showConflict">
      清单内容有更新（妈妈刚修改），点击刷新后可继续编辑
    </view>

    <block v-if="undone.length > 0">
      <view class="sectTitle">未采购 · {{ undone.length }} 件</view>
      <view class="card">
        <view
          :class="['cardItem', 'f_between', { divider: item.id !== undone[undone.length - 1].id }]"
          v-for="item in undone"
          :key="item.id"
        >
          <view class="f_start">
            <view class="check" @click="toggle(item)"></view>
            <view class="desc">
              <view class="name">{{ item.name }}</view>
              <view class="hint">{{ item.from }} · {{ item.owner }}</view>
            </view>
          </view>
          <text class="tag gray">{{ item.group }}</text>
        </view>
      </view>
    </block>

    <block v-if="done.length > 0">
      <view class="sectTitle">已采购 · {{ done.length }} 件</view>
      <view class="card">
        <view
          :class="['cardItem', 'f_between', { divider: item.id !== done[done.length - 1].id }]"
          v-for="item in done"
          :key="item.id"
        >
          <view class="f_start">
            <view class="check done" @click="toggle(item)"></view>
            <view class="desc">
              <view class="name doneLine">{{ item.name }}</view>
            </view>
          </view>
          <text class="small">{{ item.owner }}</text>
        </view>
      </view>
    </block>
  </b-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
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

<style lang="scss" scoped>
.shoppingPage {
  padding: 0 30rpx 40rpx;

  // 标题
  .nav {
    width: 100%;
    padding: 30rpx 0;
    font-size: 36rpx;
    font-weight: 900;

    text {
      font-size: 24rpx;
      color: var(--primary);
      font-weight: 500;
    }
  }

  // 提示
  .warnTips {
    background: rgba(185, 127, 14, 0.14);
    border-radius: 8rpx;
    padding: 14rpx 20rpx;
    font-size: 24rpx;
    color: #b97f0e;
    margin-bottom: 20rpx;
  }

  // 模块信息
  .sectTitle {
    font-size: 24rpx;
    color: var(--muted);
    padding: 16rpx 6rpx;
  }

  .card {
    padding: 8rpx 28rpx;

    .cardItem {
      padding: 20rpx 0;
      &.divider {
        border-bottom: 1px solid var(--border);
      }

      .desc {
        margin-left: 20rpx;
        .name {
          font-size: 30rpx;
          &.doneLine {
            text-decoration: line-through;
            opacity: 0.55;
          }
        }

        .hint {
          margin-top: 4rpx;
        }
      }
    }
  }
}
</style>
