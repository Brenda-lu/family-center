<template>
  <div class="page">
    <div class="metrics">
      <div v-for="m in dashboard.metrics" :key="m.label" class="metric">
        <div class="l">{{ m.label }}</div>
        <div class="v">{{ m.value }}</div>
        <div class="d" :class="m.type === 'up' ? 'up' : 'flat'">{{ m.delta }}</div>
      </div>
    </div>

    <div class="page-card">
      <div class="page-title">近 7 日快递录入量</div>
      <div class="bars">
        <div v-for="b in dashboard.weekBars" :key="b.date" class="bar">
          <i :style="{ height: (b.value / maxBar) * 100 + '%' }"></i>
          <span>{{ b.date }}</span>
        </div>
      </div>
    </div>

    <div class="page-card">
      <div class="page-title">最近操作</div>
      <el-table :data="recentLogs" size="large">
        <el-table-column prop="time" label="时间" width="160" />
        <el-table-column prop="account" label="账号" width="90" />
        <el-table-column prop="module" label="模块" width="110" />
        <el-table-column prop="action" label="动作" min-width="260" show-overflow-tooltip />
        <el-table-column prop="result" label="结果" width="90">
          <template #default="{ row }">
            <el-tag :type="row.result === '成功' ? 'success' : row.result === '失败' ? 'danger' : 'warning'" size="small">
              {{ row.result }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { dashboard, opLogs } from '@/mock'

const recentLogs = computed(() => opLogs.slice(0, 3))
const maxBar = computed(() => Math.max(...dashboard.weekBars.map((b) => b.value)))
</script>

<style scoped>
.metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.metric {
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  padding: 16px;
}
.metric .l {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 8px;
}
.metric .v {
  font-size: 26px;
  font-weight: 700;
}
.metric .d {
  font-size: 12px;
  margin-top: 6px;
  color: var(--el-text-color-secondary);
}
.metric .d.up {
  color: var(--el-color-success);
}
.bars {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  height: 150px;
  padding: 0 8px;
}
.bar {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
.bar i {
  width: 55%;
  background: var(--el-color-primary);
  border-radius: 4px 4px 0 0;
  display: block;
}
.bar span {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}
</style>
