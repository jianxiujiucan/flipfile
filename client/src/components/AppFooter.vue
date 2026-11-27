<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getServerYear } from "../api";
import { tools } from "../config/tools";

const currentYear = ref(new Date().getFullYear());

onMounted(async () => {
  try {
    currentYear.value = await getServerYear();
  } catch {
    // 接口不可用时保留本机当前年份，避免版权年份为空。
  }
});
</script>

<template>
  <footer class="site-footer">
    <!-- 全量工具链接：SEO 内链 -->
    <nav class="footer-links">
      <RouterLink v-for="t in tools" :key="t.key" :to="t.path">{{
        t.shortTitle
      }}</RouterLink>
    </nav>
    <p class="footer-note">© {{ currentYear }} FlipFile</p>
  </footer>
</template>
