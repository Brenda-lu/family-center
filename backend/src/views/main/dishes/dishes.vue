<template>
  <div class="page">
    <div class="page-card">
      <div class="filters">
        <el-input v-model="query.keyword" placeholder="菜名 / 食材关键词" clearable style="width: 220px" />
        <el-select v-model="query.category" placeholder="分类" clearable style="width: 130px">
          <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
        </el-select>
        <el-select v-model="query.difficulty" placeholder="难度" clearable style="width: 110px">
          <el-option label="简单" value="简单" />
          <el-option label="中等" value="中等" />
          <el-option label="困难" value="困难" />
        </el-select>
        <el-select v-model="query.status" placeholder="状态" clearable style="width: 110px">
          <el-option label="上架" value="上架" />
          <el-option label="下架" value="下架" />
        </el-select>
        <el-button type="primary" @click="onQuery">查询</el-button>
        <el-button @click="onReset">重置</el-button>
        <el-button type="primary" plain style="margin-left: auto" @click="openEditor()">+ 新增菜谱</el-button>
      </div>

      <el-table :data="paged" size="large">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="菜名" min-width="140" />
        <el-table-column prop="category" label="分类" width="90" />
        <el-table-column prop="difficulty" label="难度" width="80" />
        <el-table-column label="耗时" width="90">
          <template #default="{ row }">{{ row.minutes }} 分钟</template>
        </el-table-column>
        <el-table-column label="用料" width="80">
          <template #default="{ row }">{{ row.ingredients.length }} 种</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '上架' ? 'success' : 'info'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditor(row)">编辑</el-button>
            <el-button v-if="row.status === '上架'" link type="danger" @click="toggle(row)">下架</el-button>
            <el-button v-else link type="primary" @click="toggle(row)">上架</el-button>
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

    <el-dialog v-model="editorVisible" :title="editing ? '编辑菜谱' : '新增菜谱'" width="640px">
      <el-form :model="form" label-width="70px">
        <el-form-item label="菜名" required>
          <el-input v-model="form.name" placeholder="如：红烧肉" />
        </el-form-item>
        <el-row :gutter="12">
          <el-col :span="8">
            <el-form-item label="分类">
              <el-select v-model="form.category" style="width: 100%">
                <el-option v-for="c in categories" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="难度">
              <el-select v-model="form.difficulty" style="width: 100%">
                <el-option label="简单" value="简单" />
                <el-option label="中等" value="中等" />
                <el-option label="困难" value="困难" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="耗时(分)">
              <el-input-number v-model="form.minutes" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="用料">
          <div class="ingredient-list">
            <div v-for="(item, i) in form.ingredients" :key="i" class="ingredient-row">
              <el-input v-model="item.name" placeholder="名称" style="flex: 1" />
              <el-input v-model="item.amount" placeholder="用量" style="width: 120px" />
              <el-button link type="danger" @click="form.ingredients.splice(i, 1)">删除</el-button>
            </div>
            <el-button link type="primary" @click="form.ingredients.push({ name: '', amount: '' })">
              + 添加用料
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="步骤">
          <div class="ingredient-list">
            <div v-for="(s, i) in form.steps" :key="i" class="ingredient-row">
              <span class="step-no">{{ i + 1 }}</span>
              <el-input v-model="form.steps[i]" type="textarea" :rows="1" placeholder="步骤描述" />
              <el-button link type="danger" @click="form.steps.splice(i, 1)">删除</el-button>
            </div>
            <el-button link type="primary" @click="form.steps.push('')">+ 添加步骤</el-button>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editorVisible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { dishList, type Dish } from '@/mock'

const categories = ['家常菜', '素菜', '荤菜', '汤羹', '主食']
const query = reactive({ keyword: '', category: '', difficulty: '', status: '' })
const applied = reactive({ ...query })
const page = ref(1)
const pageSize = 10

const filtered = computed(() =>
  dishList.filter(
    (d) =>
      (!applied.keyword || d.name.includes(applied.keyword) || d.ingredients.some((i) => i.name.includes(applied.keyword))) &&
      (!applied.category || d.category === applied.category) &&
      (!applied.difficulty || d.difficulty === applied.difficulty) &&
      (!applied.status || d.status === applied.status)
  )
)
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function onQuery() {
  Object.assign(applied, query)
  page.value = 1
}
function onReset() {
  query.keyword = ''
  query.category = ''
  query.difficulty = ''
  query.status = ''
  onQuery()
}

const editorVisible = ref(false)
const editing = ref<Dish | null>(null)
const form = reactive<{ name: string; category: string; difficulty: Dish['difficulty']; minutes: number; ingredients: { name: string; amount: string }[]; steps: string[] }>({
  name: '',
  category: '家常菜',
  difficulty: '简单',
  minutes: 30,
  ingredients: [{ name: '', amount: '' }],
  steps: ['']
})

function openEditor(dish?: Dish) {
  editing.value = dish ?? null
  if (dish) {
    form.name = dish.name
    form.category = dish.category
    form.difficulty = dish.difficulty
    form.minutes = dish.minutes
    form.ingredients = dish.ingredients.map((i) => ({ ...i }))
    form.steps = [...dish.steps]
  } else {
    form.name = ''
    form.category = '家常菜'
    form.difficulty = '简单'
    form.minutes = 30
    form.ingredients = [{ name: '', amount: '' }]
    form.steps = ['']
  }
  editorVisible.value = true
}

function save() {
  if (!form.name.trim()) {
    ElMessage.warning('请填写菜名')
    return
  }
  // TODO: 对接 /api/admin/dishes（主表 + 用料 + 步骤同一事务保存）
  ElMessage.success(editing.value ? '保存成功（mock）' : '新增成功（mock）')
  editorVisible.value = false
}

function toggle(dish: Dish) {
  // TODO: 对接 /api/admin/dishes/:id/status
  dish.status = dish.status === '上架' ? '下架' : '上架'
  ElMessage.success(`已${dish.status}（mock）`)
}
</script>

<style scoped>
.filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.ingredient-list {
  width: 100%;
}
.ingredient-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  margin-bottom: 8px;
}
.step-no {
  width: 20px;
  height: 20px;
  flex: none;
  border-radius: 50%;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 4px;
}
</style>
