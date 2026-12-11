<template>
  <view>
    <view class="statusbar"><text>9:41</text><text>●●●</text></view>
    <view class="screen">
      <view class="navbar">
        <view class="back" @click="goBack">‹</view>
        <text class="nav-title">家庭设置</text>
      </view>

      <view class="card" style="text-align: center; padding: 20px">
        <view class="family-name">小卢家</view>
        <view class="small">创建于 2026-12 · 3 位成员</view>
        <view class="invite">
          <view class="small">家庭邀请码</view>
          <view class="code invite-code">LUJIA-8842</view>
          <view class="invite-act">
            <text class="act" @click="copyCode">复制</text>
            <text class="act" style="color: var(--muted)">|</text>
            <text class="act" @click="resetCode">重置（管理员）</text>
          </view>
        </view>
      </view>

      <view class="sect">成员</view>
      <view class="card" style="padding: 4px 14px">
        <view v-for="(m, i) in members" :key="m.id" class="row member-row" :class="{ divider: i < members.length - 1 }">
          <view class="avatar s">{{ m.name[0] }}</view>
          <view class="grow">
            <view class="member-name">{{ m.name }}</view>
            <view class="small">{{ m.joined }}</view>
          </view>
          <text v-if="m.isAdmin" class="tag t-blue">管理员</text>
          <text v-else class="tag t-red" @click="removeMember(m)">移除</text>
        </view>
      </view>

      <view class="card" style="padding: 4px 14px; margin-top: 14px">
        <view class="row opt-row divider">
          <view class="grow opt">修改密码</view>
          <text class="small">›</text>
        </view>
        <view class="row opt-row" @click="logout">
          <view class="grow opt danger">退出登录</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { family } from '@/mock'

const members = family.members

function copyCode() {
  uni.setClipboardData({
    data: family.inviteCode,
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

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped>
.family-name {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 4px;
}
.invite {
  margin-top: 14px;
  background: var(--secondary);
  border-radius: 10px;
  padding: 10px;
}
.invite-code {
  color: var(--primary);
  margin-top: 4px;
}
.invite-act {
  margin-top: 6px;
  font-size: 12px;
  display: flex;
  justify-content: center;
  gap: 10px;
}
.act {
  color: var(--primary);
}
.member-row {
  padding: 11px 0;
}
.member-row.divider {
  border-bottom: 1px solid var(--border);
}
.member-name {
  font-size: 13px;
}
.opt-row {
  padding: 11px 0;
}
.opt-row.divider {
  border-bottom: 1px solid var(--border);
}
.opt {
  font-size: 13px;
}
.danger {
  color: #d64545;
}
</style>
