<script setup lang="ts">
import { useAuthStore } from '../stores/auth';
import { toolByKey } from '../config/tools';

const auth = useAuthStore();

// 头部导航放几个热门工具（SEO 内链）
const hotKeys = ['pdf-to-word', 'jpg-to-png', 'image-compress', 'pdf-compress'];
const hotTools = hotKeys
  .map((k) => toolByKey.get(k))
  .filter((t): t is NonNullable<typeof t> => Boolean(t));
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="logo">Flip<span>File</span></RouterLink>
      <nav class="nav">
        <RouterLink v-for="t in hotTools" :key="t.key" :to="t.path">
          {{ t.shortTitle }}
        </RouterLink>
      </nav>
      <div v-if="auth.authEnabled" class="auth-area">
        <template v-if="auth.isLoggedIn">
          <span class="username">👤 {{ auth.username }}</span>
          <button class="btn btn-ghost" @click="auth.logout()">退出</button>
        </template>
        <button v-else class="btn btn-primary" @click="auth.openAuthDialog()">
          登录 / 注册
        </button>
      </div>
    </div>
  </header>
</template>
