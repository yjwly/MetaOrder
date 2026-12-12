<script setup lang="ts">
import { onLaunch, onError } from '@dcloudio/uni-app'
import { useUserStore } from '@/store/user'

onLaunch(() => {
  const user = useUserStore()
  user.restore()
  // 冷启动无令牌直接回登录页
  if (!user.accessToken) {
    uni.reLaunch({ url: '/pages/login/index' })
  }
})

onError((err) => {
  console.error('[app error]', err)
})
</script>

<template>
  <slot />
</template>
