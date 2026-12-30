<template>
  <b-page class="loginPage f_col_center">
    <view class="login_brand f_col_center">
      <view class="logo f_center">全</view>
      <view class="brand_name">全家计划</view>
      <view class="hint">吃什么 · 买什么 · 快递 · 家庭安排</view>
    </view>

    <view class="login_form">
      <b-form ref="bFormRef" :formData="loginForm" />
      <button class="btn" @click="onLogin">登 录</button>

      <view class="f_center">
        <text class="link" @click="_to('/auth/register')">注册新账号</text>
      </view>
    </view>
  </b-page>
</template>

<script setup lang="ts">
import type { FormItemInter } from '@/components/b-form/form'
import BForm from '@/components/b-form/b-form.vue'
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { api_login } from '@/service/auth'
import { _to } from '@/utils'

const loginForm: FormItemInter[] = [
  { value: 'username', name: '用户名', rules: [{ required: true, errorMessage: '用户名 不能为空' }] },
  {
    value: 'password',
    type: 'password',
    name: '密码',
    rules: [{ required: true, errorMessage: '密码 不能为空' }]
  }
]

const userStore = useUserStore()
const bFormRef = ref<InstanceType<typeof BForm>>()
async function onLogin() {
  try {
    const formData = await bFormRef.value?.validate()
    const res = await api_login(formData)
    userStore.setUserInfo(res)

    uni.reLaunch({ url: '/pages/home/index' })
  } catch (error) {
    console.error('登录失败：', error)
  }
}
</script>

<style lang="scss" scoped>
.loginPage {
  padding: 0 48rpx;

  // 装饰
  .login_brand {
    text-align: center;

    .logo {
      width: 112rpx;
      height: 112rpx;
      border-radius: 32rpx;
      font-size: 48rpx;
      font-weight: 700;
      color: #fff;
      background: var(--primary);
    }
    .brand_name {
      font-size: 38rpx;
      font-weight: 900;
      margin: 28rpx 0 8rpx 0;
      letter-spacing: 4rpx;
    }
  }

  .login_form {
    margin: 60rpx 0;

    .btn {
      margin: 40rpx 0;
    }
  }
}
</style>
