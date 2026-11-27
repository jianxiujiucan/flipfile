import multer from 'multer';
import { config } from '../config';

/**
 * 使用内存存储：单文件上限 10MB，转换完成后原始文件立即丢弃，
 * 不落盘更符合"隐私"卖点。
 *
 * defParamCharset: busboy 默认按 latin1 解码 multipart 文件名，
 * 中文文件名会变成乱码（如「销售报表.jpg」→「ÏúÊÛ±¨±í.jpg」），
 * multer 2.x 运行时会透传该选项给 busboy，但 @types/multer 未收录，需断言。
 */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.maxFileSizeMb * 1024 * 1024,
    files: 1,
  },
  defParamCharset: 'utf8',
} as multer.Options);
