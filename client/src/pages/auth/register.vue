<template>
  <b-page class="regPage">
    <b-navbar title="注册新账号" />

    <view class="regStep">
      <view class="hint">注册后可以创建自己的家庭，或用邀请码加入家人的家庭。</view>
      <b-form ref="registerFormRef" :formData="registerForm" />

      <button class="btn" @click="onRegister">注册</button>
      <view class="link" @click="_to('/auth/login', 'reLaunch')">已有账号？返回登录</view>
    </view>
  </b-page>
</template>

<script setup lang="ts">
import type { FormItemInter } from '@/components/b-form/form'
import BForm from '@/components/b-form/b-form.vue'
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { api_register } from '@/service/auth'
import { _to } from '@/utils'

// 注册新账号
const registerForm: FormItemInter[] = [
  {
    value: 'username',
    name: '用户名',
    rules: [{ required: true, errorMessage: '用户名 不能为空' }],
    valueShow: 'lumeiqin'
  },
  {
    value: 'password',
    type: 'password',
    name: '密码',
    rules: [{ required: true, errorMessage: '密码 不能为空' }],
    valueShow: '123'
  },
  {
    value: 'confirmPass',
    type: 'password',
    name: '确认密码',
    rules: [
      { required: true, errorMessage: '确认密码 不能为空' },
      {
        validateFunction(rule: any, value: any, data: any, callback: (...args: any) => any) {
          if (value !== data.password) {
            callback('两次密码不一致')
          }
          return true
        }
      }
    ],
    valueShow: '123'
  },
  { value: 'inviteCode', name: '邀请码', placeholder: '邀请码，选填' }
]

const userStore = useUserStore()
const registerFormRef = ref<InstanceType<typeof BForm>>()
async function onRegister() {
  try {
    const { username, password, inviteCode } = await registerFormRef.value?.validate()
    const res = await api_register({ username, password, inviteCode })
    userStore.setUserInfo(res)

    uni.reLaunch({ url: '/pages/home/index' })
  } catch (error) {
    console.error('注册失败：', error)
  }
}
</script>

<style lang="scss" scoped>
.regPage {
  .regStep {
    padding: 0 40rpx;

    .hint {
      margin-bottom: 30rpx;
    }

    .link {
      text-align: center;
      margin-top: 30rpx;
    }
  }
}
</style>
