<script setup lang="ts">
import { computed, onUnmounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Cellphone, Lock, Message } from '@element-plus/icons-vue'
import { register, sendCode } from '@/api/auth'
import type { AccountType } from '@/api/types'
import AuthLayout from '@/layouts/AuthLayout.vue'

const router = useRouter()

const formRef = ref<FormInstance>()
const loading = ref(false)
const sending = ref(false)
const mode = ref<AccountType>('phone')
const countdown = ref(0)
let timer: number | undefined

const form = reactive({
  account: '',
  code: '',
  password: '',
  confirm: '',
  agree: false
})

const rules = computed<FormRules>(() => ({
  account:
    mode.value === 'phone'
      ? [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ]
      : [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] }
        ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{4,6}$/, message: '验证码为 4-6 位数字', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请设置密码', trigger: 'blur' },
    { min: 8, max: 32, message: '密码长度 8-32 位', trigger: 'blur' },
    { pattern: /^(?=.*[A-Za-z])(?=.*\d).+$/, message: '需同时包含字母和数字', trigger: 'blur' }
  ],
  confirm: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_rule: unknown, value: string, callback: (e?: Error) => void) => {
        if (value !== form.password) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur'
    }
  ]
}))

const accountLabel = computed(() => (mode.value === 'phone' ? '手机号' : '邮箱'))
const accountPlaceholder = computed(() =>
  mode.value === 'phone' ? '请输入 11 位手机号' : '请输入常用邮箱'
)
const codePlaceholder = computed(() =>
  mode.value === 'phone' ? '请输入短信验证码' : '请输入邮箱验证码'
)

function switchMode(next: AccountType) {
  if (mode.value === next) return
  mode.value = next
  form.account = ''
  form.code = ''
  formRef.value?.clearValidate()
}

function startCountdown() {
  countdown.value = 60
  timer = window.setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0) {
      window.clearInterval(timer)
      timer = undefined
    }
  }, 1000)
}

onUnmounted(() => {
  if (timer) window.clearInterval(timer)
})

async function onSendCode() {
  if (countdown.value > 0 || sending.value) return

  const accountValid = await new Promise<boolean>((resolve) => {
    if (!formRef.value) return resolve(false)
    formRef.value.validateField('account', (isValid) => resolve(!!isValid))
  })
  if (!accountValid) return

  sending.value = true
  try {
    await sendCode({
      account: form.account.trim(),
      accountType: mode.value,
      scene: 'register'
    })
    ElMessage.success('验证码已发送，请查收')
    startCountdown()
  } catch (error: any) {
    const status: number | undefined = error?.response?.status
    ElMessage.warning(
      status === 404
        ? '验证码接口还没实现（POST /api/auth/code），联调阶段可先手填 4-6 位数字'
        : status && status >= 500
          ? '验证码发送失败：后端服务未启动或短信/邮件服务未接入'
          : '验证码发送失败，请稍后再试'
    )
  } finally {
    sending.value = false
  }
}

async function onSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  if (!form.agree) {
    ElMessage.warning('请先阅读并同意服务条款与隐私政策')
    return
  }

  loading.value = true
  try {
    await register({
      account: form.account.trim(),
      accountType: mode.value,
      code: form.code,
      password: form.password
    })
    ElMessage.success('注册成功，请使用新账号登录')
    router.replace('/login')
  } catch (error: any) {
    const status: number | undefined = error?.response?.status
    if (status === 404) {
      ElMessage.warning('注册接口还没实现（POST /api/auth/register），后端补上即可打通')
    } else if (status && status >= 500) {
      ElMessage.error(`注册失败（${status}），请确认后端服务已启动`)
    } else if (status) {
      ElMessage.error(`注册失败（${status}）`)
    } else {
      ElMessage.error('网络异常，请稍后再试')
    }
  } finally {
    loading.value = false
  }
}

function onAltRegister(name: string) {
  ElMessage.info(`${name} 授权登录尚未开通，请先用手机号或邮箱注册`)
}

function onTerms() {
  ElMessage.info('服务条款待法务提供正式文本')
}
</script>

<template>
  <AuthLayout>
    <section class="auth-card auth-card--wide">
      <div class="auth-card__brand">
        <span class="auth-brand__mark auth-brand__mark--sm">M</span>
        <b>元序 MetaOrder</b>
      </div>

      <h1 class="auth-card__title">创建账号</h1>
      <p class="auth-card__sub">手机号或邮箱注册，一分钟完成</p>

      <div class="auth-tabs">
        <button
          class="auth-tab"
          :class="{ 'is-active': mode === 'phone' }"
          type="button"
          @click="switchMode('phone')"
        >
          手机号注册
        </button>
        <button
          class="auth-tab"
          :class="{ 'is-active': mode === 'email' }"
          type="button"
          @click="switchMode('email')"
        >
          邮箱注册
        </button>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        :validate-on-rule-change="false"
        label-position="top"
        hide-required-asterisk
        @submit.prevent="onSubmit"
      >
        <el-form-item :label="accountLabel" prop="account">
          <el-input
            v-model="form.account"
            size="large"
            :placeholder="accountPlaceholder"
            :prefix-icon="mode === 'phone' ? Cellphone : Message"
            clearable
          />
        </el-form-item>

        <el-form-item label="验证码" prop="code">
          <div class="auth-code">
            <el-input
              v-model="form.code"
              size="large"
              :placeholder="codePlaceholder"
              maxlength="6"
            />
            <button
              class="auth-code__btn"
              type="button"
              :disabled="countdown > 0 || sending"
              @click="onSendCode"
            >
              {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
            </button>
          </div>
        </el-form-item>

        <el-form-item label="设置密码" prop="password">
          <el-input
            v-model="form.password"
            size="large"
            type="password"
            placeholder="8-32 位，需含字母和数字"
            :prefix-icon="Lock"
            show-password
            autocomplete="new-password"
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirm">
          <el-input
            v-model="form.confirm"
            size="large"
            type="password"
            placeholder="请再次输入密码"
            :prefix-icon="Lock"
            show-password
            autocomplete="new-password"
          />
        </el-form-item>

        <div class="auth-agree">
          <el-checkbox v-model="form.agree" size="small">
            我已阅读并同意
            <a class="auth-link" @click.stop="onTerms">服务条款</a>
            与
            <a class="auth-link" @click.stop="onTerms">隐私政策</a>
          </el-checkbox>
        </div>

        <el-button
          class="auth-submit"
          type="primary"
          size="large"
          native-type="submit"
          :loading="loading"
        >
          注册
        </el-button>
      </el-form>

      <div class="auth-alt">
        <span class="auth-alt__title">第三方账号快速注册</span>
        <div class="auth-alt__list">
          <button class="auth-alt__item" type="button" @click="onAltRegister('微信')">
            <span class="auth-alt__icon auth-alt__icon--wx">微</span>
            <span class="auth-alt__label">微信</span>
          </button>
          <button class="auth-alt__item" type="button" @click="onAltRegister('QQ')">
            <span class="auth-alt__icon auth-alt__icon--qq">Q</span>
            <span class="auth-alt__label">QQ</span>
          </button>
          <button class="auth-alt__item" type="button" @click="onAltRegister('企业微信')">
            <span class="auth-alt__icon auth-alt__icon--wxwork">企</span>
            <span class="auth-alt__label">企业微信</span>
          </button>
        </div>
      </div>

      <p class="auth-switch">
        已有账号？
        <router-link class="auth-link" to="/login">去登录</router-link>
      </p>
    </section>
  </AuthLayout>
</template>