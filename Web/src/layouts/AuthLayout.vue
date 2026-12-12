<template>
  <div class="auth">
    <aside class="auth__side">
      <div class="auth__art" aria-hidden="true"></div>

      <div class="auth__inner">
        <div class="auth-brand">
          <span class="auth-brand__mark">M</span>
          <span class="auth-brand__text">
            <b>元序</b>
            <i>MetaOrder</i>
          </span>
        </div>

        <p class="auth-tagline">
          <span class="auth-tagline__line"></span>
          让制造更高效 · 让资源更有序
          <span class="auth-tagline__line"></span>
        </p>
      </div>

      <footer class="auth__foot">
        <span class="auth-foot__mark">M</span>
        元序 MetaOrder · 企业级 ERP / MES 一体化平台
      </footer>
    </aside>

    <main class="auth__main">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts"></script>