<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import ConvertPanel from '../components/ConvertPanel.vue';
import RelatedTools from '../components/RelatedTools.vue';
import { toolByKey } from '../config/tools';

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
        <li>点击上方上传区域，或把文件直接拖进去（支持 {{ tool.accept.join(' ') }} 格式）</li>
        <li>文件上传后自动开始转换，一般几秒钟即可完成</li>
        <li>转换完成后自动开始下载，文件随即从服务器删除</li>
      </ul>
      <h2>为什么选择 FlipFile？</h2>
      <ul>
        <li>免费使用：不限转换次数，单文件最大 10MB</li>
        <li v-if="tool.requiresAuth">登录即用：AI 功能消耗大模型算力，登录后免费使用</li>
        <li v-else>无需注册：打开网页即用，不强制登录</li>
        <li>隐私安全：所有文件在转换完成后立即自动删除，服务器不留存</li>
      </ul>
    </section>

    <RelatedTools :tool="tool" />
  </main>
</template>
