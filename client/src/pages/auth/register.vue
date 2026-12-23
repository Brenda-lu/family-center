<template>
  <b-page class="regPage">
    <b-navbar :title="navTitle" />

    <!-- 注册新账号 -->
    <view class="regStep" v-if="navTitle === '注册新账号'">
      <view class="hint">注册后可以创建自己的家庭，或用邀请码加入家人的家庭。</view>
      <b-form ref="registerFormRef" :formData="registerForm" />

      <button class="btn" @click="onRegister">注册</button>
      <view class="link" @click="_to('/auth/login', 'reLaunch')">已有账号？返回登录</view>
    </view>

    <!-- 加入家庭 -->
    <view v-else class="regStep">
      <view class="hint">邀请码在「设置」页可以查看和重置。</view>
      <b-form ref="joinFormRef" :formData="joinForm" />
      <button class="btn" @click="onJoin">加入</button>
      <view class="link" @click="mode = 'register'">没有邀请码？去注册账号</view>
    </view>
  </b-page>
</template>

<script setup lang="ts">
import BForm from '@/components/b-form/b-form.vue'
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { _to } from '@/utils'

const mode = ref<'register' | 'join'>('register')
const navTitle = computed(() => (mode.value === 'register' ? '注册新账号' : '加入家庭'))
onLoad((query) => (mode.value = query?.mode ?? 'register'))

// 注册新账号
const registerForm = [
  { value: 'username', name: '用户名', rules: [{ required: true, errorMessage: '用户名 不能为空' }] },
  {
    value: 'password',
    type: 'password',
    name: '密码',
    rules: [{ required: true, errorMessage: '密码 不能为空' }]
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
    ]
  }
]
const registerFormRef = ref<InstanceType<typeof BForm>>()
async function onRegister() {
  try {
    const formData = await registerFormRef.value?.validate()
    console.log('表单数据：', formData)

    // // TODO: 对接 /api/client/auth/login（RSA 加密密码，返回双令牌）
    // const res = await loginApi(formData)
    // console.log('接口响应：', res)

    uni.reLaunch({ url: '/pages/home/index' })
  } catch (error) {
    console.error('注册失败：', error)
  }
}

// 加入家庭
const joinForm = [{ value: 'inviteCode', name: '邀请码', rules: [{ required: true, errorMessage: '邀请码 不能为空' }] }]
const joinFormRef = ref<InstanceType<typeof BForm>>()
async function onJoin() {
  try {
    const formData = await joinFormRef.value?.validate()
    console.log('表单数据：', formData)

    // TODO: 对接 /api/client/auth/register → /api/client/families/join（校验邀请码，写入家庭成员）

    uni.reLaunch({ url: '/pages/home/index' })
  } catch (error) {
    console.error('加入家庭失败：', error)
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
