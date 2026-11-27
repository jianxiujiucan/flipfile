import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  // 默认部署在域名根目录；线上通过 VITE_BASE_PATH=/flipfile/ 构建。
  base: process.env.VITE_BASE_PATH || '/',
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        // AI 转换（pdf-to-html）逐页调用大模型，可能耗时几分钟
        timeout: 300000,
        proxyTimeout: 300000,
      },
    },
  },
});
