<template>
  <div class="page">
    <div class="page-card">
      <div class="filters">
        <el-input v-model="keyword" placeholder="家庭 / 成员 / 取件码" clearable style="width: 220px" />
        <el-select v-model="source" placeholder="来源" clearable style="width: 110px">
          <el-option label="OCR" value="OCR" />
          <el-option label="粘贴" value="粘贴" />
        </el-select>
        <el-select v-model="status" placeholder="状态" clearable style="width: 110px">
          <el-option label="待取" value="待取" />
          <el-option label="已取" value="已取" />
          <el-option label="待核对" value="待核对" />
        </el-select>
        <el-button type="primary" @click="onQuery">查询</el-button>
        <el-button @click="onReset">重置</el-button>
      </div>

      <el-table :data="paged" size="large">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="family" label="家庭" min-width="110" />
        <el-table-column prop="member" label="录入人" width="80" />
        <el-table-column label="来源" width="90">
          <template #default="{ row }">
            <el-tag :type="row.source === 'OCR' ? 'primary' : 'info'" size="small">{{ row.source }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="取件码" width="110">
          <template #default="{ row }">
            <span class="code">{{ row.code }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="驿站位置" min-width="160" show-overflow-tooltip />
        <el-table-column prop="carrier" label="快递公司" width="90" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '已取' ? 'info' : row.status === '待核对' ? 'warning' : 'success'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="录入时间" width="150" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openRaw(row)">短信原文</el-button>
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

    <el-drawer v-model="drawerVisible" title="短信原文 / 图片溯源" size="420px">
      <div v-if="current" class="raw">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="家庭">{{ current.family }}</el-descriptions-item>
          <el-descriptions-item label="录入人">{{ current.member }}（{{ current.source }}）</el-descriptions-item>
          <el-descriptions-item label="取件码">{{ current.code }}</el-descriptions-item>
          <el-descriptions-item label="驿站">{{ current.location }}</el-descriptions-item>
          <el-descriptions-item label="录入时间">{{ current.createdAt }}</el-descriptions-item>
        </el-descriptions>
        <div class="raw-text">{{ current.rawText }}</div>
        <p class="raw-tip">原图存放于服务端 server/data/uploads/，数据库仅存相对路径。</p>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { expressRecords, type ExpressRecord } from '@/mock'

const keyword = ref('')
const source = ref('')
const status = ref('')
const applied = ref({ keyword: '', source: '', status: '' })
const page = ref(1)
const pageSize = 10

const filtered = computed(() =>
  expressRecords.filter(
    (r) =>
      (!applied.value.keyword || r.family.includes(applied.value.keyword) || r.member.includes(applied.value.keyword) || r.code.includes(applied.value.keyword)) &&
      (!applied.value.source || r.source === applied.value.source) &&
      (!applied.value.status || r.status === applied.value.status)
  )
)
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function onQuery() {
  applied.value = { keyword: keyword.value, source: source.value, status: status.value }
  page.value = 1
}
function onReset() {
  keyword.value = ''
  source.value = ''
  status.value = ''
  onQuery()
}

const drawerVisible = ref(false)
const current = ref<ExpressRecord | null>(null)
function openRaw(record: ExpressRecord) {
  current.value = record
  drawerVisible.value = true
}
</script>

<style scoped>
.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.code {
  font-family: ui-monospace, Menlo, monospace;
  font-weight: 600;
  letter-spacing: 1px;
}
.raw-text {
  margin-top: 14px;
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 8px;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
}
.raw-tip {
  margin-top: 12px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
