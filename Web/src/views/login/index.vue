<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Lock, User } from '@element-plus/icons-vue'
import { login } from '@/api/auth'
import { useUserStore } from '@/store/user'
import AuthLayout from '@/layouts/AuthLayout.vue'

const REMEMBER_KEY = 'metaorder-login-name'

const route = useRoute()
const router = useRouter()
const user = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const remembered = localStorage.getItem(REMEMBER_KEY) ?? ''

const form = reactive({
  userName: remembered,
  password: ''
})
const remember = ref(!!remembered)

const rules: FormRules = {
  userName: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function onSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const tokens = await login({
      userName: form.userName.trim(),
      password: form.password,
      deviceType: 'web'
    })
    user.setToken(tokens.accessToken, tokens.refreshToken)

    if (remember.value) localStorage.setItem(REMEMBER_KEY, form.userName.trim())
    else localStorage.removeItem(REMEMBER_KEY)

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.replace(redirect)
  } catch {
    // 错误提示由 http 响应拦截器统一弹出
  } finally {
    loading.value = false
  }
}

function onForgot() {
  ElMessage.info('请联系系统管理员重置密码')
}

function onAltLogin(name: string) {
  ElMessage.info(`${name} 登录尚未开通，请使用账号密码登录`)
}
</script>

<template>
  <AuthLayout>
    <section class="auth-card">
      <div class="auth-card__brand">
        <span class="auth-brand__mark auth-brand__mark--sm">M</span>
        <b>元序 MetaOrder</b>
      </div>

      <h1 class="auth-card__title">账号登录</h1>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        hide-required-asterisk
        @submit.prevent="onSubmit"
      >
        <el-form-item label="账号" prop="userName">
          <el-input
            v-model="form.userName"
            size="large"
            placeholder="用户名 / 手机号 / 邮箱"
            :prefix-icon="User"
            autocomplete="username"
            clearable
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            size="large"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            autocomplete="current-password"
            show-password
          />
        </el-form-item>

        <div class="auth-row">
          <el-checkbox v-model="remember" size="small">记住我</el-checkbox>
          <a class="auth-link" @click="onForgot">忘记密码？</a>
        </div>

        <el-button
          class="auth-submit"
          type="primary"
          size="large"
          native-type="submit"
          :loading="loading"
        >
          登录
        </el-button>
      </el-form>

      <div class="auth-alt">
        <span class="auth-alt__title">其他登录方式</span>
        <div class="auth-alt__list">
          <button class="auth-alt__item" type="button" @click="onAltLogin('微信')">
            <span class="auth-alt__icon auth-alt__icon--wx">微</span>
            <span class="auth-alt__label">微信</span>
          </button>
          <button class="auth-alt__item" type="button" @click="onAltLogin('QQ')">
            <span class="auth-alt__icon auth-alt__icon--qq">Q</span>
            <span class="auth-alt__label">QQ</span>
          </button>
          <button class="auth-alt__item" type="button" @click="onAltLogin('企业微信')">
            <span class="auth-alt__icon auth-alt__icon--wxwork">企</span>
            <span class="auth-alt__label">企业微信</span>
          </button>
        </div>
      </div>

      <p class="auth-switch">
        还没有账号？
        <router-link class="auth-link" to="/register">立即注册</router-link>
      </p>
      <p class="auth-ver">版本 v0.1.0</p>
    </section>
  </AuthLayout>
</template>