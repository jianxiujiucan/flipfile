<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import ConvertPanel from "../components/ConvertPanel.vue";
import RelatedTools from "../components/RelatedTools.vue";
import { toolByKey } from "../config/tools";

const route = useRoute();
const tool = computed(() => toolByKey.get(route.meta.toolKey as string));
</script>

<template>
  <main v-if="tool" class="tool-page container">
    <div class="tool-hero">
      <h1>{{ tool.title }}</h1>
      <p class="intro">{{ tool.intro }}</p>
    </div>

    <!-- key 确保切换工具时重置转换面板状态 -->
    <ConvertPanel :key="tool.key" :tool="tool" />

    <!-- SEO 说明文案 -->
    <section class="seo-content">
      <h2>如何使用「{{ tool.shortTitle }}」？</h2>
      <ul>
        <li>
          点击上方上传区域，或把文件直接拖进去（支持
          {{ tool.accept.join(" ") }} 格式）
        </li>
        <li>文件上传后自动开始转换，一般几秒钟即可完成</li>
        <li>转换完成后自动开始下载，文件随即从服务器删除</li>
      </ul>
    </section>

    <RelatedTools :tool="tool" />
  </main>
</template>
