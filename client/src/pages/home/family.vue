<template>
  <b-page>
    <b-navbar title="家庭设置" />

    <view class="familyPage">
      <view class="card familyCard">
        <view class="name">{{ userStore.familyInfo?.name }}</view>
        <view class="hint">
          创建于 {{ userStore.familyInfo?.createAt }} · {{ userStore.familyInfo?.member_count }} 位成员
        </view>

        <view class="invite">
          <view class="hint">家庭邀请码</view>
          <view class="code">{{ userStore.familyInfo?.invite_code }}</view>
          <view class="inviteAct f_center">
            <text @click="copyCode">复制</text>
            <block v-if="userStore.familyInfo?.role == 'admin'">
              <text style="color: var(--muted)">|</text>
              <text @click="resetCode">重置</text>
            </block>
          </view>
        </view>
      </view>

      <view class="sectTitle">家庭成员</view>
      <view class="card memberCard">
        <view
          :class="['memberRow f_between', { divider: i < members.length - 1 }]"
          v-for="(m, i) in members"
          :key="m.id"
        >
          <view class="f_start">
            <view class="avatar">{{ m.name[0] }}</view>
            <view>
              <view class="name">{{ m.name }}</view>
              <view class="hint">{{ m.joined }}</view>
            </view>
          </view>

          <text v-if="m.isAdmin" class="tag blue">管理员</text>
          <text v-else class="tag red" @click="removeMember(m)">移除</text>
        </view>
      </view>

      <view class="card actionCard">
        <view class="optRow f_between"> 修改密码 <text class="hint">›</text> </view>
        <view class="optRow f_start" @click="logout">退出登录 </view>
      </view>
    </view>
  </b-page>
</template>

<script setup lang="ts">
import { family } from '@/mock'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const members = family.members

function copyCode() {
  if (!userStore.familyInfo?.invite_code) return
  uni.setClipboardData({
    data: userStore.familyInfo?.invite_code,
    success: () => uni.showToast({ title: '邀请码已复制', icon: 'none' })
  })
}

function resetCode() {
  uni.showModal({
    title: '重置邀请码',
    content: '确认重置家庭邀请码？原邀请码立即失效。',
    success: (res) => {
      if (res.confirm) uni.showToast({ title: '已重置（mock）', icon: 'none' })
    }
  })
}

function removeMember(m: { id: number; name: string }) {
  uni.showModal({
    title: '移除成员',
    content: `确认将「${m.name}」移出家庭？其录入数据保留。`,
    success: (res) => {
      if (res.confirm) uni.showToast({ title: '已移除（mock）', icon: 'none' })
    }
  })
}

function logout() {
  uni.showToast({ title: '退出登录（mock）', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.familyPage {
  padding-left: 30rpx;
  padding-right: 30rpx;

  .familyCard {
    text-align: center;
    padding: 40rpx;

    .name {
      font-size: 32rpx;
      font-weight: 700;
    }

    > .hint {
      margin: 8rpx 0 28rpx 0;
    }

    .invite {
      background: var(--secondary);
      border-radius: 10px;
      padding: 20rpx;

      .code {
        color: var(--primary);
        margin-top: 12rpx;
      }

      .inviteAct {
        margin-top: 12rpx;
        font-size: 24rpx;
        gap: 10px;
        text {
          color: var(--primary);
        }
      }
    }
  }

  .memberCard {
    padding: 8rpx 28rpx;

    .memberRow {
      padding: 22rpx 0;
      &.divider {
        border-bottom: 1px solid var(--border);
      }

      .name {
        font-size: 28rpx;
      }
    }
  }

  .actionCard {
    padding: 8rpx 28rpx;
    margin-top: 28rpx;

    .optRow {
      height: 88rpx;
      font-size: 28rpx;

      &:first-child {
        border-bottom: 1px solid var(--border);

        .hint {
          font-size: 40rpx;
        }
      }

      &:last-child {
        color: #d64545;
      }
    }
  }
}
</style>
