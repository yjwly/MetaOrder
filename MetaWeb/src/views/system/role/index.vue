<!-- ================================================================
  views/system/role/index.vue —— 角色管理页

  和用户管理页结构基本一样：查询 → 表格 → 分页 → 增删改。
  区别：角色多了个"数据范围"字段，决定这个角色能看到哪些数据。
================================================================ -->

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { addRole, deleteRole, getRoleList, updateRole } from '@/api/system'
import type { RoleQuery, RoleSaveParams, SysRole } from '@/api/system'

/**
 * 数据范围可选项
 * 后端存的是数字，页面上要显示中文，所以做一张"数字→文字"的对照表
 */
const dataScopeOptions = [
  { value: 1, label: '全部' }, // 不管哪个公司哪个人，都能看
  { value: 2, label: '本公司及子公司' }, // 集团用
  { value: 3, label: '本公司' }, // 只看到自己公司的数据
  { value: 4, label: '本部门' }, // 只看自己部门
  { value: 5, label: '自定义' }, // 手动勾选能看哪些部门
]

/**
 * 把数字变成中文，用于表格显示
 * ?? 表示左边没找到就显示 '-'
 */
function scopeLabel(value: number) {
  return dataScopeOptions.find((item) => item.value === value)?.label ?? '-'
}

// ---------------- 列表状态 ----------------

const loading = ref(false) // 表格加载中
const list = ref<SysRole[]>([]) // 当前页数据
const total = ref(0) // 总条数

/**
 * 查询条件（后端 RoleQueryDto 里有 pageIndex/pageSize/keyword/name/status）
 */
const query = reactive<RoleQuery>({
  pageIndex: 1,
  pageSize: 10,
  keyword: '',
  name: '',
})

/**
 * 加载角色列表
 */
async function load() {
  loading.value = true
  try {
    const page = await getRoleList({ ...query })
    list.value = page.items
    total.value = page.total
  } catch {
    // 错误提示已由拦截器统一处理
  } finally {
    loading.value = false
  }
}

/**
 * 查询：页码归 1 再查
 */
function handleSearch() {
  query.pageIndex = 1
  load()
}

/**
 * 重置条件
 */
function handleReset() {
  query.pageIndex = 1
  query.pageSize = 10
  query.name = ''
  load()
}

// ---------------- 新增 / 编辑弹窗 ----------------

const dialogVisible = ref(false) // 弹窗开不开
const saving = ref(false) // 提交中
const editingId = ref<string>('') // 正在编辑的 ID
const isEdit = ref(false) // 是编辑还是新增
const formRef = ref<FormInstance>() // 表单实例，用来校验

/**
 * 弹窗表单数据（对应后端 RoleCreateDto）
 */
const form = reactive<RoleSaveParams>({
  code: '',
  name: '',
  dataScope: 3, // 默认"本公司"，比较安全的默认值
  remark: '',
})

/**
 * 校验规则：编码和名称必填
 */
const rules: FormRules = {
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
}

/**
 * 清空表单
 */
function resetForm() {
  form.code = ''
  form.name = ''
  form.dataScope = 3
  form.remark = ''
  editingId.value = ''
  formRef.value?.clearValidate() // 清掉上次的红色提示
}

/**
 * 新增：清空后打开弹窗
 */
function openAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

/**
 * 编辑：把这一行的数据填进表单再打开
 */
function openEdit(row: SysRole) {
  isEdit.value = true
  resetForm()
  editingId.value = row.id
  form.code = row.code
  form.name = row.name
  form.dataScope = row.dataScope
  form.remark = row.remark ?? ''
  dialogVisible.value = true
}

/**
 * 提交：先校验，再按模式调新增或修改接口
 */
async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    if (isEdit.value) {
      await updateRole(editingId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      await addRole({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    load() // 刷新列表
  } catch {
    // 错误提示已由拦截器统一处理
  } finally {
    saving.value = false
  }
}

/**
 * 删除：先确认再删
 */
async function handleDelete(row: SysRole) {
  try {
    await ElMessageBox.confirm(`确定删除角色「${row.name}」吗？`, '提示', { type: 'warning' })
  } catch {
    return // 用户点了取消
  }
  try {
    await deleteRole(row.id)
    ElMessage.success('删除成功')
    load()
  } catch {
    // 错误提示已由拦截器统一处理
  }
}

// 页面打开时先加载一次
onMounted(load)
</script>

<template>
  <div class="page">
    <!-- ============ 查询区 ============ -->
    <el-card shadow="never" class="query-card">
      <el-form :inline="true" @submit.prevent>
        <el-form-item label="角色名称">
          <el-input
            v-model="query.name"
            placeholder="请输入角色名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
        <el-form-item style="float: right">
          <el-button type="primary" plain @click="openAdd">新增角色</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- ============ 表格 ============ -->
    <el-card shadow="never">
      <el-table v-loading="loading" :data="list" border stripe style="width: 100%">
        <el-table-column prop="code" label="角色编码" min-width="140" />
        <el-table-column prop="name" label="角色名称" min-width="140" />

        <!-- 数据范围：存的是数字，显示时要转成中文 -->
        <el-table-column label="数据范围" width="150">
          <template #default="{ row }">{{ scopeLabel(row.dataScope) }}</template>
        </el-table-column>

        <!-- show-overflow-tooltip：太长就显示省略号，鼠标移上去看全文 -->
        <el-table-column prop="remark" label="备注" min-width="200" show-overflow-tooltip />

        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- ============ 分页 ============ -->
      <div class="pager">
        <el-pagination
          v-model:current-page="query.pageIndex"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="load"
          @size-change="handleSearch"
        />
      </div>
    </el-card>

    <!-- ============ 新增 / 编辑弹窗 ============ -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      width="480px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="form.code" placeholder="如 admin / sale" />
        </el-form-item>
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>

        <el-form-item label="数据范围">
          <el-select v-model="form.dataScope" style="width: 100%">
            <!-- 循环渲染下拉选项，:value 是选中后存进 form.dataScope 的值 -->
            <el-option
              v-for="item in dataScopeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="备注">
          <!-- textarea 是多行文本框，:rows="2" 表示默认两行高 -->
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.query-card :deep(.el-form-item) {
  margin-bottom: 0;
}

.pager {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}
</style>
