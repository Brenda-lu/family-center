<template>
  <div class="layout">
    <aside class="side">
      <div class="logo">
        全家计划
        <small>管理端</small>
      </div>
      <el-menu
        router
        :default-active="$route.path"
        background-color="transparent"
        text-color="rgba(255,255,255,.72)"
        active-text-color="#ffffff"
        class="menu"
      >
        <el-menu-item index="/main/dashboard">
          <el-icon><Odometer /></el-icon><span>工作台</span>
        </el-menu-item>
        <el-menu-item index="/main/dishes">
          <el-icon><Dish /></el-icon><span>菜谱管理</span>
        </el-menu-item>
        <el-menu-item index="/main/families">
          <el-icon><House /></el-icon><span>家庭管理</span>
        </el-menu-item>
        <el-menu-item index="/main/express">
          <el-icon><Box /></el-icon><span>快递记录</span>
        </el-menu-item>
        <el-menu-item index="/main/logs">
          <el-icon><Document /></el-icon><span>操作日志</span>
        </el-menu-item>
      </el-menu>
      <div class="foot">
        <span>admin</span>
        <el-link type="info" :underline="false" @click="onLogout">退出</el-link>
      </div>
    </aside>
    <main class="main">
      <router-view></router-view>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { Odometer, Dish, House, Box, Document } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
route.matched.forEach(() => {})

function onLogout() {
  localStorage.removeItem('qp_admin_token')
  router.push('/login')
}
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.side {
  width: 180px;
  flex: none;
  background: #153f37;
  display: flex;
  flex-direction: column;
  padding: 14px 0;
}
.logo {
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  padding: 6px 20px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  margin-bottom: 8px;
}
.logo small {
  display: block;
  font-size: 11px;
  font-weight: 400;
  opacity: 0.6;
  margin-top: 2px;
}
.menu {
  border-right: none;
  flex: 1;
}
.menu :deep(.el-menu-item.is-active) {
  background: rgba(255, 255, 255, 0.14);
}
.foot {
  padding: 10px 20px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  gap: 12px;
}
.main {
  flex: 1;
  min-width: 0;
  background: var(--el-fill-color-lighter);
}
</style>
