<script setup lang="ts">
import { computed } from 'vue';
import { toolByKey } from '../config/tools';
import type { Tool } from '../types';

const props = defineProps<{ tool: Tool }>();

const relatedTools = computed(() =>
  props.tool.related
    .map((key) => toolByKey.get(key))
    .filter((t): t is Tool => Boolean(t)),
);
</script>

<template>
  <section v-if="relatedTools.length" class="related">
    <h2>你还可能需要</h2>
    <div class="tools-grid">
      <RouterLink v-for="t in relatedTools" :key="t.key" :to="t.path" class="tool-card">
        <span class="badge">{{ t.badge }}</span>
        <h3>{{ t.shortTitle }}</h3>
      </RouterLink>
    </div>
  </section>
</template>
