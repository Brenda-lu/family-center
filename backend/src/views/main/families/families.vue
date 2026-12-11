<template>
  <div class="page">
    <div class="page-card">
      <div class="filters">
        <el-input v-model="keyword" placeholder="家庭名 / 成员名" clearable style="width: 220px" />
        <el-select v-model="status" placeholder="状态" clearable style="width: 110px">
          <el-option label="正常" value="正常" />
          <el-option label="已禁用" value="已禁用" />
        </el-select>
        <el-button type="primary" @click="onQuery">查询</el-button>
        <el-button @click="onReset">重置</el-button>
      </div>

      <el-table :data="paged" size="large">
        <el-table-column prop="name" label="家庭名" min-width="120" />
        <el-table-column prop="creator" label="创建者" width="90" />
        <el-table-column prop="members" label="成员" width="70" />
        <el-table-column prop="inviteCode" label="邀请码" width="130" />
        <el-table-column label="清单条目" width="90">
          <template #default="{ row }">{{ row.shoppingItems }} 条</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="110" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '正常' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="onDetail(row)">详情</el-button>
            <el-button link type="primary" :disabled="row.status === '已禁用'" @click="onResetCode(row)">
              重置邀请码
            </el-button>
            <el-button v-if="row.status === '正常'" link type="danger" @click="onDisable(row)">禁用</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        :page-size="pageSize"
        :total="filtered.length"
        layout="total, prev, pager, next"
        style="margin-top: 14px; justify-content: flex-end"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { familyList, type Family } from '@/mock'

const keyword = ref('')
const status = ref('')
const applied = ref({ keyword: '', status: '' })
const page = ref(1)
const pageSize = 10

const filtered = computed(() =>
  familyList.filter(
    (f) =>
      (!applied.value.keyword || f.name.includes(applied.value.keyword) || f.creator.includes(applied.value.keyword)) &&
      (!applied.value.status || f.status === applied.value.status)
  )
)
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function onQuery() {
  applied.value = { keyword: keyword.value, status: status.value }
  page.value = 1
}
function onReset() {
  keyword.value = ''
  status.value = ''
  onQuery()
}

function onDetail(_family: Family) {
  // TODO: 对接 /api/admin/families/:id（成员、清单、快递、日历数据量）
  ElMessage.info('详情页开发中（mock）')
}
function onResetCode(family: Family) {
  ElMessageBox.confirm(`确认重置「${family.name}」的家庭邀请码？原邀请码立即失效。`, '重置邀请码', { type: 'warning' })
    .then(() => {
      // TODO: 对接 /api/admin/families/:id/invite-code
      ElMessage.success('邀请码已重置（mock）')
    })
    .catch(() => {})
}
function onDisable(family: Family) {
  ElMessageBox.confirm(`确认禁用「${family.name}」？该家庭全部成员将无法访问。`, '禁用家庭', { type: 'warning' })
    .then(() => {
      family.status = '已禁用'
      ElMessage.success('已禁用（mock）')
    })
    .catch(() => {})
}
</script>

<style scoped>
.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
</style>
