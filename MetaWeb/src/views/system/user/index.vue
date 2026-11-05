<!-- ================================================================
  views/system/user/index.vue —— 用户管理页

  这个页面干了四件事：
    1. 查询条件（关键字、状态）→ 点查询就把条件带给后端
    2. 表格展示后端返回的用户列表
    3. 分页器翻页、改每页条数
    4. 新增 / 编辑 / 删除 用户
================================================================ -->

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { addUser, deleteUser, getUserList, updateUser } from '@/api/system'
import type { SysUser, UserQuery, UserSaveParams } from '@/api/system'

// ---------------- 列表相关的状态 ----------------

// loading 为 true 时表格会显示"加载中"遮罩
const loading = ref(false)
// 当前页的用户数据，表格绑的就是它
const list = ref<SysUser[]>([])
// 总条数，分页器要用
const total = ref(0)

/**
 * 查询条件
 * 这个对象同时绑在查询表单和分页器上：
 *   改输入框 → query.keyword 变
 *   翻页     → query.pageIndex 变
 * 所以发请求之前把整个 query 带上就行
 */
const query = reactive<UserQuery>({
  pageIndex: 1, // 当前第几页
  pageSize: 10, // 每页几条
  keyword: '', // 模糊搜索关键字
  status: undefined, // 状态筛选，undefined 表示不筛
})

/**
 * 加载列表（最核心的方法，翻页、搜索、增删改之后都靠它刷新）
 */
async function load() {
  loading.value = true
  try {
    // {...query} 是把响应式对象复制成普通对象传给接口
    const page = await getUserList({ ...query })
    // 接口返回的是分页对象，拆出列表和总数
    list.value = page.items
    total.value = page.total
  } catch {
    // 出错提示已由拦截器统一弹过，这里不用重复弹
  } finally {
    loading.value = false // 不管成败都要关掉加载状态
  }
}

/**
 * 点"查询"按钮
 * 必须先把页码归到第 1 页，否则结果变了但页码还停在旧位置会看不到数据
 */
function handleSearch() {
  query.pageIndex = 1
  load()
}

/**
 * 点"重置"按钮：把条件恢复成初始值再查一次
 */
function handleReset() {
  query.pageIndex = 1
  query.pageSize = 10
  query.keyword = ''
  query.status = undefined
  load()
}

// ---------------- 新增 / 编辑弹窗相关的状态 ----------------

// 弹窗显示不显示
const dialogVisible = ref(false)
// 提交按钮的转圈状态
const saving = ref(false)
// 正在编辑哪条记录的 ID（空字符串表示是"新增"）
const editingId = ref<string>('')
// 当前是编辑模式还是新增模式，用来切换标题和显示哪些字段
const isEdit = ref(false)
// 弹窗里表单的实例，用来做校验
const formRef = ref<FormInstance>()

/**
 * 弹窗表单的数据
 * 字段名要和后端 UserCreateDto 一致（小驼峰）
 */
const form = reactive<UserSaveParams>({
  userName: '',
  realName: '',
  password: '',
  mobile: '',
  email: '',
  status: 1, // 默认启用
})

/**
 * 校验规则：用户名和姓名必填
 */
const rules: FormRules = {
  userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
}

/**
 * 把表单清空，准备下一次打开
 */
function resetForm() {
  form.userName = ''
  form.realName = ''
  form.password = ''
  form.mobile = ''
  form.email = ''
  form.status = 1
  editingId.value = ''
  // 清掉上一次残留的红色校验提示
  formRef.value?.clearValidate()
}

/**
 * 点"新增用户"：清空表单，打开弹窗
 */
function openAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

/**
 * 点某一行的"编辑"：把这一行的数据填进表单，打开弹窗
 * 注意：用户名和密码在编辑时不给改，因为后端 UpdateAsync 只更新
 *      姓名/手机/邮箱/状态，其他字段传了也不生效
 */
function openEdit(row: SysUser) {
  isEdit.value = true
  resetForm()
  editingId.value = row.id
  form.userName = row.userName
  form.realName = row.realName
  form.mobile = row.mobile ?? '' // ?? 是"如果左边是 null/undefined 就用右边"
  form.email = row.email ?? ''
  form.status = row.status
  dialogVisible.value = true
}

/**
 * 弹窗点"确定"：先校验，再根据模式调新增还是修改接口
 */
async function handleSubmit() {
  if (!formRef.value) return

  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    if (isEdit.value) {
      // 编辑：带上 ID 调修改接口
      await updateUser(editingId.value, { ...form })
      ElMessage.success('修改成功')
    } else {
      // 新增：不用 ID
      await addUser({ ...form })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false // 关弹窗
    load() // 重新查一次列表，页面上就能看到新数据
  } catch {
    // 错误提示已由拦截器统一处理
  } finally {
    saving.value = false
  }
}

/**
 * 点某一行的"删除"
 */
async function handleDelete(row: SysUser) {
  try {
    // 先让用户确认，点取消会抛异常，catch 里直接 return
    await ElMessageBox.confirm(`确定删除用户「${row.realName || row.userName}」吗？`, '提示', {
      type: 'warning',
    })
  } catch {
    return
  }

  try {
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    load() // 删完刷新列表
  } catch {
    // 错误提示已由拦截器统一处理
  }
}

// 页面第一次显示时自动加载一次列表
onMounted(load)
</script>

<template>
  <div class="page">
    <!-- ============ 查询条件区 ============ -->
    <el-card shadow="never" class="query-card">
      <!-- :inline="true" 让表单项横着排成一行 -->
      <el-form :inline="true" @submit.prevent>
        <el-form-item label="关键字">
          <!-- clearable 会出现小叉号，点一下清空输入 -->
          <el-input
            v-model="query.keyword"
            placeholder="用户名 / 姓名"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>

        <el-form-item style="float: right">
          <el-button type="primary" plain @click="openAdd">新增用户</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- ============ 表格区 ============ -->
    <el-card shadow="never">
      <!-- v-loading 绑 loading，为 true 时表格上面盖一层"加载中" -->
      <el-table v-loading="loading" :data="list" border stripe style="width: 100%">
        <!-- prop 是取 list 里每条数据的哪个字段 -->
        <el-table-column prop="userName" label="用户名" min-width="120" />
        <el-table-column prop="realName" label="姓名" min-width="100" />
        <el-table-column prop="mobile" label="手机号" min-width="130" />
        <el-table-column prop="email" label="邮箱" min-width="180" />

        <!-- 状态这一列要显示标签而不是数字，所以用自定义模板 -->
        <el-table-column label="状态" width="90" align="center">
          <!-- #default="{ row }" 拿到当前这一行的数据 -->
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="lastLoginTime" label="最后登录" min-width="170" />

        <!-- 操作列，fixed="right" 横向滚动时固定在右边 -->
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- ============ 分页器 ============ -->
      <div class="pager">
        <!-- v-model:current-page 双向绑定页码：用户翻页会直接改 query.pageIndex -->
        <!-- @current-change 翻页后触发 load 刷新数据 -->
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
    <!-- v-model 控制弹窗显示；标题根据模式变化 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="480px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <!-- v-if="!isEdit"：这两个字段只在新增时显示，编辑时隐藏 -->
        <el-form-item v-if="!isEdit" label="用户名" prop="userName">
          <el-input v-model="form.userName" placeholder="登录账号" />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码">
          <el-input v-model="form.password" type="password" show-password placeholder="初始密码" />
        </el-form-item>

        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.mobile" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
        </el-form-item>

        <el-form-item label="状态">
          <!-- 开关：打开是 1（启用），关掉是 0（禁用） -->
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>

      <!-- #footer 是弹窗底部的按钮区 -->
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
/* 页面整体：上下两块卡片之间留 12px 间距 */
.page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* :deep() 改 Element Plus 内部样式：去掉表单项默认的下边距，让一行更紧凑 */
.query-card :deep(.el-form-item) {
  margin-bottom: 0;
}

/* 分页器靠右 */
.pager {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}
</style>
