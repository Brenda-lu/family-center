<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <div class="logo">全</div>
        <h2>全家计划 · 管理端</h2>
        <p>管理员账号与客户端分表，独立登录</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" size="large" @keyup.enter="onLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="管理员账号" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="密码" :prefix-icon="Lock" />
        </el-form-item>
        <el-button type="primary" size="large" class="submit" :loading="loading" @click="onLogin">
          登 录
        </el-button>
        <p class="tip">首次登录或重置密码后强制修改密码</p>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'

const router = useRouter()
const formRef = ref<FormInstance>()
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules: FormRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function onLogin() {
  await formRef.value?.validate().catch(() => Promise.reject())
  loading.value = true
  // TODO: 对接 /api/admin/auth/login（RSA 加密传输 + bcrypt）
  setTimeout(() => {
    localStorage.setItem('qp_admin_token', 'mock-token')
    ElMessage.success('登录成功')
    router.push('/main/dashboard')
    loading.value = false
  }, 400)
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--el-fill-color-light);
}
.login-card {
  width: 360px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 14px;
  padding: 30px 28px 20px;
}
.brand {
  text-align: center;
  margin-bottom: 22px;
}
.logo {
  width: 52px;
  height: 52px;
  margin: 0 auto 12px;
  border-radius: 14px;
  background: var(--el-color-primary);
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.brand h2 {
  font-size: 17px;
  font-weight: 600;
}
.brand p {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}
.submit {
  width: 100%;
  margin-top: 4px;
}
.tip {
  text-align: center;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 14px;
}
</style>
