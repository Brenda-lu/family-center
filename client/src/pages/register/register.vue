<template>
  <b-page>
    <b-navbar :title="step === 1 ? '注册新账号' : '设置你的家庭'" @back="goBack" />

    <view class="regPage">
      <!-- 第一步：注册账号 -->
      <view v-if="step === 1" class="stepBody">
        <view class="h-sub">注册后可以创建自己的家庭，或用邀请码加入家人的家庭。</view>
        <b-form :formData="registerForm" />
        <button class="btn" @click="nextStep">下一步</button>
        <view class="alt-link" @click="goBack">已有账号？返回登录</view>
      </view>

      <!-- 第二步：创建 / 加入家庭 -->
      <view v-else class="stepBody">
        <view class="mode-switch">
          <view class="chip" :class="{ on: mode === 'create' }" @click="mode = 'create'"
            >创建新家庭</view
          >
          <view class="chip" :class="{ on: mode === 'join' }" @click="mode = 'join'"
            >凭邀请码加入</view
          >
        </view>

        <view v-if="mode === 'create'">
          <view class="h-sub">创建后你会成为这个家庭的管理员，可以把邀请码分享给家人。</view>
          <view class="input-box"
            ><input v-model="familyName" placeholder="家庭名称（如：美美家）"
          /></view>
        </view>

        <view v-else>
          <view class="h-sub">向家人要一个邀请码，加入后即可共享菜谱、清单、快递和日历。</view>
          <view class="input-box">
            <input v-model="inviteCode" class="code" placeholder="6 位邀请码" maxlength="6" />
          </view>
          <view class="card join-hint">
            <view class="small">邀请码在家人「家庭设置」页可以查看和重置。</view>
          </view>
        </view>

        <button class="btn" @click="onSubmit">
          {{ mode === 'create' ? '创建并进入' : '加入家庭' }}
        </button>
        <view class="alt-link" @click="step = 1">上一步</view>
      </view>
    </view>
  </b-page>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const step = ref<1 | 2>(1)
const mode = ref<'create' | 'join'>('create')

const registerForm = reactive([
  { value: 'username', name: '用户名', placeholder: '用户名（3-20 位字符）', required: true },
  {
    value: 'password',
    type: 'password',
    name: '密码',
    placeholder: '密码（至少 8 位）',
    required: true
  },
  {
    value: 'confirmPass',
    type: 'password',
    name: '确认密码',
    placeholder: '确认密码',
    required: true
  },
  {
    value: 'select1',
    type: 'select',
    name: '测试单选',
    placeholder: '测试单选',
    required: true,
    options: [
      {
        value: 0,
        text: '选项1'
      }
    ]
  }
])

const familyName = ref('')
const inviteCode = ref('')

// 登录页「凭邀请码加入家庭」直达加入模式
onLoad((query) => {
  if (query && query.mode === 'join') {
    mode.value = 'join'
    step.value = 2
  }
})

function nextStep() {
  const name = registerForm.field.username.trim()
  if (name.length < 3 || name.length > 20) {
    uni.showToast({ title: '用户名需 3-20 位字符', icon: 'none' })
    return
  }
  if (registerForm.field.password.length < 8) {
    uni.showToast({ title: '密码至少 8 位', icon: 'none' })
    return
  }
  if (registerForm.field.password !== registerForm.field.confirm) {
    uni.showToast({ title: '两次密码不一致', icon: 'none' })
    return
  }
  step.value = 2
}

function onSubmit() {
  if (mode.value === 'create') {
    if (!familyName.value.trim()) {
      uni.showToast({ title: '请填写家庭名称', icon: 'none' })
      return
    }
    // TODO: 对接 /api/client/auth/register（bcrypt 加密密码）→ /api/client/families（创建家庭，生成邀请码）
  } else {
    if (inviteCode.value.trim().length !== 6) {
      uni.showToast({ title: '邀请码为 6 位', icon: 'none' })
      return
    }
    // TODO: 对接 /api/client/auth/register → /api/client/families/join（校验邀请码，写入家庭成员）
  }
  uni.reLaunch({ url: '/pages/home/index' })
}

function goBack() {
  uni.navigateBack()
  // 兜底：无上一页时回到登录
  setTimeout(() => {
    uni.reLaunch({ url: '/pages/login/login' })
  }, 300)
}
</script>

<style lang="scss" scoped>
.regPage {
  padding: 0 30rpx;
}

.stepBody {
}
.mode-switch {
  display: flex;
  gap: 10px;
  margin-bottom: 6px;
}
.mode-switch .chip {
  margin: 0;
}
.join-hint {
  padding: 10px 14px;
}
.alt-link {
  text-align: center;
  font-size: 13px;
  color: var(--primary);
  margin-top: 18px;
}
</style>
