<!-- ================================================================
  views/login/index.vue —— 登录页

  流程：用户填账号密码 → 点登录 → 调后端接口 → 拿到令牌 → 存起来 → 跳首页
================================================================ -->

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { login } from '@/api/auth'
import { useUserStore } from '@/store/user'

const router = useRouter() // 用来跳转页面
const userStore = useUserStore() // 用来存令牌

// formRef 是表单实例，有了它才能调用表单的校验方法
// ref<FormInstance>() 里的 FormInstance 是 Element Plus 的类型
const formRef = ref<FormInstance>()

// loading 控制登录按钮转圈，防止用户连点多次
const loading = ref(false)

/**
 * 表单数据
 * reactive 表示"响应式对象"：里面字段一变，页面立刻跟着变
 * 这里预填了 admin/123456，方便自己调试，正式上线要删掉
 */
const form = reactive({
  userName: 'admin',
  password: '123456',
})

/**
 * 表单校验规则
 * trigger: 'blur' 表示"鼠标离开输入框时检查"
 */
const rules: FormRules = {
  userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

/**
 * 点登录按钮时执行
 */
async function handleLogin() {
  // 表单实例还没准备好就退出（正常不会发生）
  if (!formRef.value) return

  // validate() 校验所有字段，失败会抛异常，所以用 catch 兜成 false
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return // 校验没过就不发请求

  loading.value = true
  try {
    // 调登录接口，deviceType 固定传 'web'，后端会按这个类型存刷新令牌
    const tokens = await login({
      userName: form.userName,
      password: form.password,
      deviceType: 'web',
    })

    // 把令牌存进全局状态（同时也会写进 localStorage，刷新页面不丢）
    userStore.setToken(tokens.accessToken, tokens.refreshToken)
    // 存下用户名，顶栏要显示
    userStore.setRealName(form.userName)

    ElMessage.success('登录成功')
    // 跳首页，首页会自动跳到用户管理
    router.push('/')
  } catch {
    // 登录失败的提示已经在 axios 拦截器里统一弹了，这里不用再弹
  } finally {
    // 不管成功失败，都要关掉按钮的转圈
    loading.value = false
  }
}
</script>

<template>
  <!-- 整页背景：深蓝渐变 -->
  <div class="login-page">
    <!-- 白色登录卡片 -->
    <div class="login-card">
      <!-- 品牌区 -->
      <div class="brand">
        <span class="brand-dot"></span>
        <span class="brand-name">元序 MetaOrder</span>
      </div>
      <p class="brand-sub">ERP + MES 一体化管理平台</p>

      <!-- el-form 表单：:model 绑定数据，:rules 绑定校验规则 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent>
        <!-- prop 要和 form 里的字段名一致，校验才知道查哪个字段 -->
        <el-form-item label="用户名" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入用户名" size="large" />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <!-- show-password 右侧会出现小眼睛，可以切换明文/密文 -->
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <!-- :loading 为 true 时按钮会转圈并且不能点 -->
          <el-button
            type="primary"
            size="large"
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >
            登 录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
/* 整页铺满，内容居中对齐 */
.login-page {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f2a4a 0%, #0b1e36 60%, #0e7490 130%);
}

/* 登录卡片 */
.login-card {
  width: 380px;
  padding: 32px 36px 20px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 18px 40px rgba(8, 20, 35, 0.35);
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-dot {
  width: 10px;
  height: 10px;
  background: #0e7490;
  border-radius: 2px;
}

.brand-name {
  font-size: 19px;
  font-weight: 700;
  color: #0f2a4a;
}

.brand-sub {
  margin: 6px 0 24px;
  font-size: 13px;
  color: #64748b;
}
</style>
