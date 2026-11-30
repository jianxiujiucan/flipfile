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
          <span class="upload-action-desktop">点击上方上传区域，或把文件直接拖进去</span>
          <span class="upload-action-mobile">点击上方上传区域选择文件</span>（支持
          {{ tool.accept.join(" ") }} 格式）
        </li>
        <li>文件上传后自动开始转换，一般几秒钟即可完成</li>
        <li>转换完成后请及时下载，手机端需点击“下载文件”；结果保留 10 分钟后自动删除</li>
      </ul>
    </section>

    <RelatedTools :tool="tool" />
  </main>
</template>
