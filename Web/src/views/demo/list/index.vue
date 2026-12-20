<script setup lang="ts">
/**
 * ============================================================================
 *  教学页：一个"标准"的 ERP 列表页长什么样
 * ----------------------------------------------------------------------------
 *  这个文件不是业务代码，是给你照着改的模板。看懂它，ERP 里 80% 的页面你都会写：
 *  查询条件 → 表格 → 分页 → 弹窗表单 → 删除确认，五件套。
 *
 *  阅读顺序建议：
 *  ① 先看 <script setup> 里的 1~6 号注释，理解数据怎么来；
 *  ② 再看 <template> 里的 ①~⑤，理解数据和界面怎么连起来；
 *  ③ 最后改着玩：把列名改掉、加一个字段、加一个查询条件。
 *
 *  接后端时只改一个地方：fetchList() 里那两行（已标注 TODO）。
 * ============================================================================
 */
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Refresh, Search } from '@element-plus/icons-vue'

/* ---------------------------------------------------------------------------
 * ① 接口类型：和后端字段一一对应
 *   主键一律 string —— 后端是雪花 ID，超出 JS 安全整数范围，用 number 会精度丢失。
 * ------------------------------------------------------------------------- */
type WorkStatus = 'pending' | 'running' | 'done'

interface WorkOrder {
  id: string
  code: string
  product: string
  qty: number
  status: WorkStatus
  createdAt: string
}

/* ---------------------------------------------------------------------------
 * ② ref vs reactive（这是 Vue3 第一个必懂的点）
 *   - ref：包一个基本类型或数组，读写要 .value，但模板里自动解包，不用写 .value
 *   - reactive：包一个对象，直接 obj.xxx，不用 .value
 *   记不住就用 ref 也行，团队统一比"正确"更重要。
 * ------------------------------------------------------------------------- */
const loading = ref(false) // 表格 loading，布尔值用 ref
const rows = ref<WorkOrder[]>([]) // 列表数据，数组用 ref
const total = ref(0) // 总条数，分页要用

// 查询条件 + 分页参数合并成一个对象，重置时一次性还原，最省事
const query = reactive({
  keyword: '',
  status: '' as '' | WorkStatus,
  pageIndex: 1,
  pageSize: 10
})

/* ---------------------------------------------------------------------------
 * ③ 枚举字典：状态的中文名和 Tag 颜色集中放这里
 *   坏味道警告：千万不要在模板里写一堆 v-if 判断"如果 status === 'done' 就显示已完工"。
 *   字典化以后，加一个状态只改这一处。
 * ------------------------------------------------------------------------- */
const statusMap: Record<WorkStatus, { label: string; type: 'info' | 'warning' | 'success' }> = {
  pending: { label: '待开工', type: 'info' },
  running: { label: '生产中', type: 'warning' },
  done: { label: '已完工', type: 'success' }
}

/** 模板里别写类型断言，抽成函数最省事，也顺手兜住了后端返回脏数据的情况 */
function statusInfo(status: string) {
  return statusMap[status as WorkStatus] ?? { label: status, type: 'info' as const }
}

/* ---------------------------------------------------------------------------
 * ④ 假数据：真正接后端时，这一整段连同 mockList 一起删掉
 * ------------------------------------------------------------------------- */
const mockList: WorkOrder[] = [
  { id: '1', code: 'MO-2026-0001', product: '不锈钢法兰 DN50', qty: 200, status: 'running', createdAt: '2026-12-10 09:12' },
  { id: '2', code: 'MO-2026-0002', product: '铝合金支架 A2', qty: 120, status: 'pending', createdAt: '2026-12-10 11:40' },
  { id: '3', code: 'MO-2026-0003', product: '注塑外壳 B 型', qty: 800, status: 'done', createdAt: '2026-12-09 08:05' },
  { id: '4', code: 'MO-2026-0004', product: '钢制机架 M1', qty: 40, status: 'running', createdAt: '2026-12-09 15:22' },
  { id: '5', code: 'MO-2026-0005', product: '控制柜面板', qty: 150, status: 'done', createdAt: '2026-12-08 10:31' },
  { id: '6', code: 'MO-2026-0006', product: '皮带轮组件', qty: 300, status: 'pending', createdAt: '2026-12-08 16:48' }
]

/* ---------------------------------------------------------------------------
 * ⑤ 查列表：真实项目只改这两行
 *   const res = await http.get<PagedResult<WorkOrder>>('/mes/work-order', { params: query })
 *   rows.value = res.items; total.value = res.total
 * 其余（loading / 分页 / 重置）都不用动。
 * ------------------------------------------------------------------------- */
async function fetchList() {
  loading.value = true
  try {
    // ---- 以下 4 行是假数据逻辑，接后端时整段替换为上面那两行 ----
    await new Promise((r) => setTimeout(r, 300))
    const filtered = mockList.filter((it) => {
      const hitKeyword = !query.keyword || it.code.includes(query.keyword) || it.product.includes(query.keyword)
      const hitStatus = !query.status || it.status === query.status
      return hitKeyword && hitStatus
    })
    const start = (query.pageIndex - 1) * query.pageSize
    rows.value = filtered.slice(start, start + query.pageSize)
    total.value = filtered.length
    // ---- 假数据逻辑结束 ----
  } finally {
    // 注意：finally 里一定要复位 loading，否则接口报错后表格会一直转圈
    loading.value = false
  }
}

/** 查询：回到第一页再查。忘了这行就会"查了但看到的是第 3 页空数据" */
function onSearch() {
  query.pageIndex = 1
  fetchList()
}

/** 重置：把条件恢复成初始值 */
function onReset() {
  query.keyword = ''
  query.status = ''
  query.pageIndex = 1
  fetchList()
}

/** 每页条数变化：页码也要回 1 */
function onSizeChange(size: number) {
  query.pageSize = size
  query.pageIndex = 1
  fetchList()
}

/* ---------------------------------------------------------------------------
 * ⑥ 弹窗表单：新增和编辑共用一个对话框
 *   editingId 为空 = 新增，有值 = 编辑。这样省掉一个组件，也省掉一堆重复代码。
 * ------------------------------------------------------------------------- */
const dialogVisible = ref(false)
const editingId = ref('')
const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive({
  code: '',
  product: '',
  qty: 1,
  status: 'pending' as WorkStatus
})

const rules: FormRules = {
  code: [{ required: true, message: '请输入工单号', trigger: 'blur' }],
  product: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
  qty: [{ required: true, message: '请输入数量', trigger: 'blur' }]
}

function openCreate() {
  editingId.value = ''
  form.code = ''
  form.product = ''
  form.qty = 1
  form.status = 'pending'
  dialogVisible.value = true
  // 打开时清掉上一次的红字，否则用户会看到"还没填就报错"
  formRef.value?.clearValidate()
}

function openEdit(row: WorkOrder) {
  editingId.value = row.id
  form.code = row.code
  form.product = row.product
  form.qty = row.qty
  form.status = row.status
  dialogVisible.value = true
  formRef.value?.clearValidate()
}

async function onSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    // TODO 接后端：
    // 新增 await http.post('/mes/work-order', form)
    // 编辑 await http.put(`/mes/work-order/${editingId.value}`, form)
    await new Promise((r) => setTimeout(r, 300))
    ElMessage.success(editingId.value ? '已保存' : '已创建')
    dialogVisible.value = false
    fetchList() // 提交完必须刷新列表，不然用户以为没保存成功
  } finally {
    submitting.value = false
  }
}

/** 删除：危险操作一律二次确认，按钮文案写清楚"删除后不可恢复" */
async function onDelete(row: WorkOrder) {
  try {
    await ElMessageBox.confirm(`确定删除工单「${row.code}」？删除后不可恢复。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch {
    return // 用户点了取消，什么都不做
  }
  // TODO 接后端：await http.delete(`/mes/work-order/${row.id}`)
  ElMessage.success('已删除')
  fetchList()
}

// onMounted：页面第一次显示时执行，等价于"进页面就加载数据"
onMounted(fetchList)
</script>

<template>
  <div class="page">
    <!-- ① 页面标题区：左边标题，右边主操作按钮 -->
    <div class="page__head">
      <div>
        <h2>生产工单</h2>
        <p>教学示例页：查询、表格、分页、弹窗表单、删除确认</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新建工单</el-button>
    </div>

    <!-- ② 查询条：表单别写成一个大 el-form，横排几个控件就够，用 flex 排 -->
    <div class="filter">
      <el-input
        v-model="query.keyword"
        placeholder="工单号 / 产品名称"
        clearable
        class="filter__input"
        @keyup.enter="onSearch"
      />
      <el-select v-model="query.status" placeholder="全部状态" clearable class="filter__select">
        <!-- 这里就是 v-for 的典型用法：遍历字典生成选项，不要手写三个 el-option -->
        <el-option v-for="(item, key) in statusMap" :key="key" :label="item.label" :value="key" />
      </el-select>
      <el-button type="primary" :icon="Search" @click="onSearch">查询</el-button>
      <el-button :icon="Refresh" @click="onReset">重置</el-button>
    </div>

    <!-- ③ 表格：v-loading 绑 loading；:data 绑数据；列用 prop 绑定字段 -->
    <el-table v-loading="loading" :data="rows" border stripe height="420">
      <el-table-column prop="code" label="工单号" width="180" />
      <el-table-column prop="product" label="产品名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="qty" label="数量" width="100" align="right" />
      <!-- 需要自定义显示时用插槽：#default="{ row }" 拿到当前行 -->
      <el-table-column label="状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="statusInfo(row.status).type" effect="light">
            {{ statusInfo(row.status).label }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" width="170" />
      <el-table-column label="操作" width="140" fixed="right" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row as WorkOrder)">编辑</el-button>
          <el-button link type="danger" @click="onDelete(row as WorkOrder)">删除</el-button>
          <!--
            按钮级权限这样写（本项目已有 v-perm 指令）：
            <el-button v-perm="'mes:workorder:delete'" link type="danger" @click="onDelete(row as WorkOrder)">删除</el-button>
            没有该按钮码的用户，元素会被直接移除。演示页没接权限数据，所以这里先注释掉。
          -->
        </template>
      </el-table-column>
    </el-table>

    <!-- ④ 分页：current-page 用 v-model:current-page 双向绑定，注意是冒号写法 -->
    <div class="pager">
      <el-pagination
        v-model:current-page="query.pageIndex"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @current-change="fetchList"
        @size-change="onSizeChange"
      />
    </div>

    <!-- ⑤ 弹窗表单：destroy-on-close 保证每次打开都是干净的 -->
    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑工单' : '新建工单'"
      width="480px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="84px">
        <el-form-item label="工单号" prop="code">
          <el-input v-model="form.code" placeholder="如 MO-2026-0007" />
        </el-form-item>
        <el-form-item label="产品名称" prop="product">
          <el-input v-model="form.product" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="数量" prop="qty">
          <el-input-number v-model="form.qty" :min="1" :max="99999" controls-position="right" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status">
            <el-option v-for="(item, key) in statusMap" :key="key" :label="item.label" :value="key" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page {
  padding: 20px;
}

.page__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.page__head h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--mo-ink);
}

.page__head p {
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--mo-text-mute);
}

.filter {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 14px;
}

.filter__input {
  width: 240px;
}

.filter__select {
  width: 150px;
}

.pager {
  display: flex;
  justify-content: flex-end;
  margin-top: 14px;
}
</style>