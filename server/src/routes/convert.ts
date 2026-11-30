import { Router } from 'express';
import path from 'path';
import { execute } from '../db';
import { optionalAuth } from '../middleware/auth';
import { quota } from '../middleware/quota';
import { upload } from '../middleware/upload';
import { getConverter } from '../services/converters';
import { getResult, saveResult } from '../utils/fileStore';
import { HttpError } from '../utils/httpError';

const router = Router();

/**
 * 转换接口：POST /api/convert/:tool （multipart，字段名 file）
 * 流程：optionalAuth → 额度检查 → multer 收文件 → 转换 → 存临时文件 → 记录日志
 */
router.post(
  '/convert/:tool',
  optionalAuth,
  quota,
  upload.single('file'),
  async (req, res, next) => {
    try {
      const file = req.file;
      if (!file) throw new HttpError(400, '请选择要转换的文件');

      const converter = getConverter(req.params.tool);
      // AI 类高成本功能仅登录用户可用（在消耗额度/读文件之前拦截）
      if (converter.requiresAuth && !req.user) {
        throw new HttpError(401, '该功能需要登录后使用');
      }
      const ext = path.extname(file.originalname).toLowerCase();
      if (!converter.acceptExts.includes(ext)) {
        throw new HttpError(400, `该工具仅支持 ${converter.acceptExts.join(' ')} 格式的文件`);
      }

      const params = (req.body ?? {}) as Record<string, string>;
      const output = await converter.convert({
        buffer: file.buffer,
        originalName: file.originalname,
        params,
      });
      // 原始文件只存在于内存，随请求结束丢弃，不落盘

      const { id, size } = await saveResult(output.buffer, output.filename, output.mime);
      await execute(
        'INSERT INTO conversion_logs (user_id, ip, tool, file_size) VALUES (?, ?, ?, ?)',
        [req.user?.id ?? null, req.ip ?? 'unknown', req.params.tool, file.size],
      );

      res.json({
        downloadUrl: `/api/download/${id}`,
        filename: output.filename,
        size,
        originalSize: file.size,
      });
    } catch (err) {
      next(err);
    }
  },
);

/** 下载接口：结果保留 10 分钟，允许 Range 请求和失败重试，到期自动删除。 */
router.get('/download/:id', async (req, res, next) => {
  try {
    const entry = getResult(req.params.id);
    if (!entry) {
      throw new HttpError(404, '文件不存在或已过期，请重新转换（转换完成后请尽快下载）');
    }
    // 临时文件以 UUID 保存且没有扩展名，必须显式返回转换器的 MIME，
    // 否则 DOCX 会变成 application/octet-stream，部分手机无法识别。
    res.type(entry.mime);
    res.download(entry.filePath, entry.filename, (err) => {
      if (err) next(err);
    });
  } catch (err) {
    next(err);
  }
});

export default router;
