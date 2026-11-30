<script setup lang="ts">
import { ref } from 'vue';
import { ApiError, convertFile, formatSize, triggerDownload } from '../api';
import { useAuthStore } from '../stores/auth';
import type { ConvertResponse, Tool } from '../types';
import UploadZone from './UploadZone.vue';

const MAX_FILE_MB = 10;

const props = defineProps<{ tool: Tool }>();
const auth = useAuthStore();

type Status = 'idle' | 'converting' | 'done' | 'error';

const status = ref<Status>('idle');
const fileName = ref('');
const errorMsg = ref('');
const result = ref<ConvertResponse | null>(null);
const quality = ref(70); // 图片压缩质量
const downloaded = ref(false);
// 手机浏览器可能拦截异步转换结束后的自动下载，保留在用户点击中触发。
const isMobile =
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));

const compressionOptions = [
  { label: '轻度压缩', description: '画质优先', quality: 85 },
  { label: '均衡压缩', description: '清晰与体积兼顾', quality: 70 },
  { label: '强力压缩', description: '体积优先', quality: 40 },
];

function onFile(file: File): void {
  // 前端先做基础校验，失败不发请求
  const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
  if (!props.tool.accept.includes(ext)) {
    errorMsg.value = `该工具仅支持 ${props.tool.accept.join(' ')} 格式的文件`;
    status.value = 'error';
    return;
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    errorMsg.value = `文件大小超过 ${MAX_FILE_MB}MB 限制，请压缩后再试`;
    status.value = 'error';
    return;
  }
  void doConvert(file);
}

async function doConvert(file: File): Promise<void> {
  fileName.value = file.name;
  status.value = 'converting';
  errorMsg.value = '';
  try {
    const params: Record<string, string> =
      props.tool.key === 'image-compress' ? { quality: String(quality.value) } : {};
    result.value = await convertFile(props.tool.key, file, params);
    status.value = 'done';
    if (!isMobile) download();
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '转换失败，请稍后再试';
    status.value = 'error';
    // AI 功能需要登录：自动弹出登录框
    if (auth.authEnabled && err instanceof ApiError && err.status === 401) {
      auth.openAuthDialog();
    }
  }
}

function download(): void {
  if (!result.value) return;
  triggerDownload(result.value.downloadUrl, result.value.filename);
  downloaded.value = true;
}

function reset(): void {
  status.value = 'idle';
  result.value = null;
  errorMsg.value = '';
  downloaded.value = false;
}
</script>

<template>
  <div>
    <!-- 图片压缩：预设档位 + 自定义画质 -->
    <div v-if="tool.key === 'image-compress' && status === 'idle'" class="compression-panel">
      <div class="compression-header">
        <span>选择压缩程度</span>
        <span class="compression-current">当前画质 {{ quality }}%</span>
      </div>
      <div class="compression-options" role="group" aria-label="压缩程度">
        <button
          v-for="option in compressionOptions"
          :key="option.label"
          type="button"
          class="compression-option"
          :class="{ active: quality === option.quality }"
          :aria-pressed="quality === option.quality"
          @click="quality = option.quality"
        >
          <strong>{{ option.label }}</strong>
          <span>{{ option.description }}</span>
        </button>
      </div>
      <label class="quality-row">
        <span>自定义画质</span>
        <input v-model.number="quality" type="range" min="10" max="95" step="5" />
        <b>{{ quality }}%</b>
      </label>
      <p class="compression-tip">画质数值越高越清晰，文件通常也越大。</p>
    </div>

    <UploadZone
      v-if="status === 'idle'"
      :accept="tool.accept"
      :requires-auth="tool.requiresAuth"
      @select="onFile"
    />

    <div v-else-if="status === 'converting'" class="convert-card">
      <div class="spinner"></div>
      <h2>正在转换…</h2>
      <p class="sub">{{ fileName }}</p>
      <p v-if="tool.aiHint" class="sub">{{ tool.aiHint }}</p>
    </div>

    <div v-else-if="status === 'done' && result" class="convert-card">
      <span class="status-icon">✅</span>
      <h2>转换完成</h2>
      <div class="result-meta">
        <span>{{ result.filename }}</span>
        <span v-if="result.size < result.originalSize">
          体积：<b>{{ formatSize(result.originalSize) }} → {{ formatSize(result.size) }}</b>
        </span>
        <span v-else>大小：{{ formatSize(result.size) }}</span>
      </div>
      <button class="btn btn-primary btn-lg" @click="download">
        {{ downloaded ? '重新下载' : '下载文件' }}
      </button>
      <p v-if="isMobile && !downloaded" class="privacy-note">请点击“下载文件”保存转换结果</p>
      <p class="privacy-note">🔒 转换结果保留 10 分钟，请及时下载，到期后自动删除</p>
      <p style="margin-top: 14px">
        <button class="btn btn-ghost" @click="reset">再转一个文件</button>
      </p>
    </div>

    <div v-else class="convert-card">
      <span class="status-icon">😥</span>
      <h2>转换失败</h2>
      <p class="error-text">{{ errorMsg }}</p>
      <button class="btn btn-primary" @click="reset">重新选择文件</button>
    </div>
  </div>
</template>
