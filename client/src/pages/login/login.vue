<template>
  <view class="login-page">
    <view class="brand">
      <view class="logo">全</view>
      <view class="brand-name">全家计划</view>
      <view class="brand-sub">吃什么 · 买什么 · 快递 · 家庭安排</view>
    </view>
    <view class="login-form">
      <view class="input-box"><input v-model="username" placeholder="用户名" /></view>
      <view class="input-box"><input v-model="password" password placeholder="密码" /></view>
      <button class="btn" @click="onLogin">登 录</button>
      <view class="links">
        <text @click="goRegister('')">注册新账号</text>
        <text @click="goRegister('join')">凭邀请码加入家庭</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLaunch } from '@dcloudio/uni-app'

const username = ref('')
const password = ref('')

onLaunch(() => {
  // App.vue 的 onLaunch 在该页也可能触发；登录态恢复逻辑统一在 App.vue
})

function onLogin() {
  if (!username.value || !password.value) {
    uni.showToast({ title: '请填写账号和密码', icon: 'none' })
    return
  }
  // TODO: 对接 /api/client/auth/login（RSA 加密密码，返回双令牌）
  uni.reLaunch({ url: '/pages/home/index' })
}

function goRegister(mode: string) {
  const query = mode ? `?mode=${mode}` : ''
  uni.navigateTo({ url: `/pages/register/register${query}` })
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 22px;
  background: var(--bg);
}
.brand {
  text-align: center;
  margin-bottom: 26px;
}
.logo {
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  border-radius: 16px;
  background: var(--primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
}
.brand-name {
  font-size: 19px;
  font-weight: 700;
}
.brand-sub {
  font-size: 12px;
  color: var(--muted);
  margin-top: 4px;
}
.links {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--primary);
  margin-top: 16px;
}
</style>
