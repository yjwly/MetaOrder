<script setup lang="ts">
import { useUserStore } from '@/store/user'

const user = useUserStore()

const features = [
  { code: 'report', name: '扫码报工', icon: '📷' },
  { code: 'list', name: '我的报工', icon: '📄' },
  { code: 'quality', name: '质量检验', icon: '✅' },
  { code: 'device', name: '设备点检', icon: '⚙️' }
]

function open(code: string) {
  const map: Record<string, string> = {
    report: '/pages-work/report/index',
    list: '/pages-work/list/index',
    quality: '/pages-quality/index/index',
    device: '/pages-device/index/index'
  }
  if (map[code]) uni.navigateTo({ url: map[code] })
}
</script>

<template>
  <view class="page">
    <view class="greet">
      <text class="hello">早上好，{{ user.realName || user.userName || '同事' }}</text>
      <text class="sub">今天也要顺利交付</text>
    </view>
    <view class="grid">
      <view v-for="item in features" :key="item.code" class="cell" @tap="open(item.code)">
        <text class="icon">{{ item.icon }}</text>
        <text class="name">{{ item.name }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.page { min-height: 100vh; background: #f5f6f8; padding: 32rpx; }
.greet { background: linear-gradient(135deg, #eaf1fe, #ffffff); border-radius: 24rpx; padding: 36rpx; }
.hello { font-size: 36rpx; font-weight: 700; display: block; color: #101828; }
.sub { font-size: 24rpx; color: #667085; margin-top: 8rpx; display: block; }
.grid { display: flex; flex-wrap: wrap; margin-top: 28rpx; background: #fff; border-radius: 24rpx; padding: 24rpx 0; }
.cell { width: 25%; display: flex; flex-direction: column; align-items: center; padding: 20rpx 0; }
.icon { font-size: 44rpx; }
.name { font-size: 24rpx; color: #344054; margin-top: 10rpx; }
</style>
