<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{ accept: string[]; requiresAuth?: boolean }>();
const emit = defineEmits<{ select: [file: File] }>();

const dragging = ref(false);
const inputRef = ref<HTMLInputElement | null>(null);

const acceptAttr = computed(() => props.accept.join(','));

function openPicker(): void {
  inputRef.value?.click();
}

function onChange(e: Event): void {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) emit('select', file);
  input.value = '';
}

function onDrop(e: DragEvent): void {
  dragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) emit('select', file);
}
</script>

<template>
  <div
    class="upload-zone"
    :class="{ dragging }"
    role="button"
    tabindex="0"
    aria-label="选择要转换的文件"
    @click="openPicker"
    @keydown.enter="openPicker"
    @keydown.space.prevent="openPicker"
    @dragover.prevent="dragging = true"
    @dragleave.prevent="dragging = false"
    @drop.prevent="onDrop"
  >
    <span class="upload-icon">📂</span>
    <p class="upload-main">
      <span class="upload-action-desktop">点击选择，或把文件拖到这里</span>
      <span class="upload-action-mobile">点击选择文件</span>
    </p>
    <p class="upload-hint">
      支持 {{ accept.join(' ') }} · 单文件不超过 10MB · 不限次数
      <template v-if="requiresAuth">· <b style="color: var(--primary)">需登录后使用</b></template>
      <template v-else>· 无需注册</template>
    </p>
    <input ref="inputRef" type="file" :accept="acceptAttr" hidden @change="onChange" />
  </div>
</template>
