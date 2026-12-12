<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'

const user = useUserStore()
const router = useRouter()

async function onLogout() {
  await user.logout()
  router.replace('/login')
}
</script>

<template>
  <div class="shell">
    <header class="bar">
      <div class="bar__brand">
        <span class="mark">M</span>
        <b>元序 MetaOrder</b>
        <em>ERP</em>
      </div>
      <div class="bar__user">
        <span class="bar__name">{{ user.realName || user.userName || '未登录' }}</span>
        <el-button link type="primary" @click="onLogout">退出登录</el-button>
      </div>
    </header>

    <main class="body">
      <div class="placeholder">
        <h2>登录链路已打通</h2>
        <p>工作台还没接上，下一步按顺序做这三件事：</p>
        <ul>
          <li>登录后调 <code>/api/system/menu/user</code> 拉菜单</li>
          <li>把菜单转成路由，用 <code>router.addRoute</code> 注入</li>
          <li>渲染侧边导航 + 面包屑，再挂第一个列表页</li>
        </ul>
      </div>
    </main>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #f4f7fc;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
  padding: 0 20px;
  background: #fff;
  border-bottom: 1px solid #e9eff8;
}

.bar__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--mo-ink);
}

.mark {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 800;
  font-style: italic;
  color: #fff;
  background: linear-gradient(135deg, #5b9bff, #1f5fe8);
}

.bar__brand em {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  font-style: normal;
  color: #3b82f6;
  background: #eef4fe;
}

.bar__user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bar__name {
  font-size: 13px;
  color: var(--mo-text-weak);
}

.body {
  display: grid;
  place-items: center;
  flex: 1;
  padding: 32px 20px;
}

.placeholder {
  width: 100%;
  max-width: 560px;
  padding: 34px 32px;
  background: #fff;
  border: 1px solid #e9eff8;
  border-radius: 14px;
  box-shadow: 0 18px 44px -26px rgba(15, 32, 66, 0.3);
}

.placeholder h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--mo-ink);
}

.placeholder p {
  margin-top: 8px;
  font-size: 13px;
  color: var(--mo-text-weak);
}

.placeholder ul {
  margin: 16px 0 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 2.1;
  color: var(--mo-text);
}

.placeholder code {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: #1d4ed8;
  background: #eef4fe;
}
</style>