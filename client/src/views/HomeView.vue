<script setup lang="ts">
import { computed } from "vue";
import { tools } from "../config/tools";

const pdfTools = computed(() => tools.filter((t) => t.category === "pdf"));
const imageTools = computed(() => tools.filter((t) => t.category === "image"));
const htmlTools = computed(() => tools.filter((t) => t.category === "html"));
</script>

<template>
  <main>
    <!-- Hero -->
    <section class="hero">
      <h1>免费好用的<em>在线文件转换</em>工具</h1>
      <div class="hero-badges">
        <span>打开即用，3 秒开始转换</span>
        <span>免注册，不强制登录</span>
        <span>转换完成自动删除文件</span>
      </div>
    </section>

    <!-- PDF 工具 -->
    <section class="section container">
      <h2 class="section-title">PDF 工具</h2>
      <p class="section-sub">PDF 与 Word、图片互转，PDF 压缩</p>
      <div class="tools-grid">
        <RouterLink
          v-for="t in pdfTools"
          :key="t.key"
          :to="t.path"
          class="tool-card"
        >
          <span class="badge">{{ t.badge }}</span>
          <h3>{{ t.shortTitle }}</h3>
          <p>{{ t.intro.slice(0, 36) }}…</p>
        </RouterLink>
      </div>
    </section>

    <!-- 图片工具 -->
    <section class="section container">
      <h2 class="section-title">图片工具</h2>
      <p class="section-sub">JPG / PNG / WEBP 互转，图片压缩</p>
      <div class="tools-grid">
        <RouterLink
          v-for="t in imageTools"
          :key="t.key"
          :to="t.path"
          class="tool-card"
        >
          <span class="badge">{{ t.badge }}</span>
          <h3>{{ t.shortTitle }}</h3>
          <p>{{ t.intro.slice(0, 36) }}…</p>
        </RouterLink>
      </div>
    </section>

    <!-- HTML 工具 -->
    <section class="section container">
      <h2 class="section-title">HTML 工具</h2>
      <p class="section-sub">
        HTML 网页转 PDF、转图片（AI 生成的 HTML 好搭档）
      </p>
      <div class="tools-grid">
        <RouterLink
          v-for="t in htmlTools"
          :key="t.key"
          :to="t.path"
          class="tool-card"
        >
          <span class="badge">{{ t.badge }}</span>
          <h3>{{ t.shortTitle }}</h3>
          <p>{{ t.intro.slice(0, 36) }}…</p>
        </RouterLink>
      </div>
    </section>

    <!-- 特性 -->
    <section class="section container">
      <h2 class="section-title">为什么选择 FlipFile</h2>
      <p class="section-sub">小而美的文件转换工具，把一件事做透</p>
      <div class="features">
        <div class="feature">
          <span class="icon">⚡</span>
          <h3>快，打开即用</h3>
          <p>无需安装软件，打开网页即可转换，电脑端自动下载，手机端点击下载。</p>
        </div>
        <div class="feature">
          <span class="icon">🚪</span>
          <h3>免注册</h3>
          <p>不强制登录，不限转换次数，单文件最大 10MB。</p>
        </div>
        <div class="feature">
          <span class="icon">🔒</span>
          <h3>隐私安全</h3>
          <p>
            原始文件只驻留内存，转换结果临时保留 10 分钟后自动删除，请及时下载。
          </p>
        </div>
      </div>
    </section>
  </main>
</template>
