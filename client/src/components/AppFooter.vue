<script setup lang="ts">
import { tools } from '../config/tools';
</script>

<template>
  <footer class="site-footer">
    <!-- 全量工具链接：SEO 内链 -->
    <nav class="footer-links">
      <RouterLink v-for="t in tools" :key="t.key" :to="t.path">{{ t.shortTitle }}</RouterLink>
    </nav>
    <p class="footer-note">
      © 2026 FlipFile · 所有文件在转换完成后立即自动删除，我们不保留你的任何数据
    </p>
  </footer>
</template>
