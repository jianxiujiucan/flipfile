import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import fs from 'fs';
import { MulterError } from 'multer';
import path from 'path';
import { config } from './config';
import authRoutes from './routes/auth';
import convertRoutes from './routes/convert';
import { sweepExpired } from './utils/fileStore';
import { HttpError } from './utils/httpError';

const app = express();

// Nginx 只转发一层代理，确保限次统计使用真实访客 IP。
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, name: 'FlipFile API' });
});
app.get('/api/site-info', (_req, res) => {
  res.json({ currentYear: new Date().getFullYear() });
});
if (config.authEnabled) {
  app.use('/api/auth', authRoutes);
}
app.use('/api', convertRoutes);

// /api 下未匹配的路由统一 404
app.use('/api', (_req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

// 生产模式：托管前端构建产物（client/dist），SPA 路由回退到 index.html
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// 全局错误处理
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `文件大小超过 ${config.maxFileSizeMb}MB 限制`
        : '文件上传失败，请重试';
    res.status(400).json({ message });
    return;
  }
  console.error('[server error]', err);
  res.status(500).json({ message: '服务器开小差了，请稍后再试' });
});

fs.mkdirSync(config.uploadDir, { recursive: true });

// 每 5 分钟清理一次过期/残留的转换产物（隐私兜底）
setInterval(() => {
  void sweepExpired();
}, 5 * 60 * 1000).unref();

app.listen(config.port, () => {
  console.log(`FlipFile API 已启动: http://localhost:${config.port}`);
});
