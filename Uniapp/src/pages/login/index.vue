<script setup lang="ts">
import { reactive, ref } from 'vue'
import { login } from '@/api/auth'
import { useUserStore } from '@/store/user'

const user = useUserStore()
const loading = ref(false)
const form = reactive({ userName: '', password: '' })

async function onSubmit() {
  if (!form.userName || !form.password) {
    uni.showToast({ title: '请输入账号与密码', icon: 'none' })
    return
  }
  loading.value = true
  try {
    const tokens = await login({ ...form, deviceType: 'mp' })
    user.setTokens(tokens.accessToken, tokens.refreshToken)
    uni.reLaunch({ url: '/pages/home/index' })
  } catch {
    // 请求层已提示，登录页不重复弹窗
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <view class="page">
    <view class="head">
      <text class="title">元序 MES</text>
      <text class="sub">移动报工 · 巡检 · 质检</text>
    </view>
    <view class="form">
      <input v-model="form.userName" class="input" placeholder="用户名 / 工号" />
      <input v-model="form.password" class="input" password placeholder="密码" />
      <button class="btn" :loading="loading" @tap="onSubmit">登录</button>
    </view>
  </view>
</template>

<style scoped>
.page { min-height: 100vh; background: #f5f6f8; padding: 120rpx 48rpx; }
.head { margin-bottom: 80rpx; }
.title { font-size: 56rpx; font-weight: 700; color: #101828; display: block; }
.sub { font-size: 28rpx; color: #667085; margin-top: 12rpx; display: block; }
.form { background: #fff; border-radius: 24rpx; padding: 40rpx; }
.input { height: 96rpx; border-bottom: 1rpx solid #eef0f4; font-size: 30rpx; }
.btn { margin-top: 48rpx; background: #1f5fd8; color: #fff; border-radius: 16rpx; font-size: 32rpx; }
</style>
