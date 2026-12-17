<script setup lang="ts">
import { reactive, watch } from "vue";
import { useRoute } from "vue-router";
import { tools } from "../config/tools";
import type { Tool } from "../types";
import NavIcon from "./NavIcon.vue";

const route = useRoute();
defineProps<{ mobile?: boolean }>();
const emit = defineEmits<{ navigate: [] }>();

interface Group {
  key: Tool["category"];
  title: string;
  icon: string;
}

const groups: Group[] = [
  { key: "pdf", title: "PDF 工具", icon: "pdf" },
  { key: "image", title: "图片工具", icon: "image" },
  { key: "html", title: "HTML 工具", icon: "html" },
];

/** 分组折叠状态：默认全部展开 */
const collapsed = reactive<Record<string, boolean>>({});

function toolsOf(category: Tool["category"]): Tool[] {
  return tools.filter((t) => t.category === category);
}

function toggle(key: string): void {
  collapsed[key] = !collapsed[key];
}

// 路由切到某个工具时，自动展开其所在分组
watch(
  () => route.path,
  (p) => {
    const current = tools.find((t) => t.path === p);
    if (current) collapsed[current.category] = false;
  },
  { immediate: true }
);
</script>

<template>
  <aside class="side-nav" :class="{ 'mobile-side-nav': mobile }" aria-label="工具导航">
    <RouterLink
      to="/"
      class="side-item side-home"
      exact-active-class="active"
      @click="emit('navigate')"
    >
      <span class="side-icon"><NavIcon name="home" /></span>
      <span class="side-label">首页</span>
    </RouterLink>

    <div v-for="g in groups" :key="g.key" class="side-group">
      <button
        type="button"
        class="side-group-title"
        :aria-expanded="!collapsed[g.key]"
        @click="toggle(g.key)"
      >
        <span class="side-icon"><NavIcon :name="g.icon" /></span>
        <span class="side-label" :class="{ collapsed: collapsed[g.key] }">{{
          g.title
        }}</span>
        <svg
          class="side-arrow"
          :class="{ collapsed: collapsed[g.key] }"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m7 9 5 5 5-5" />
        </svg>
      </button>
      <div v-show="!collapsed[g.key]" class="side-items">
        <RouterLink
          v-for="t in toolsOf(g.key)"
          :key="t.key"
          :to="t.path"
          class="side-item"
          active-class="active"
          @click="emit('navigate')"
        >
          <span class="side-icon"><NavIcon :name="t.key" /></span>
          <span class="side-label">{{ t.shortTitle }}</span>
        </RouterLink>
      </div>
    </div>
  </aside>
</template>
