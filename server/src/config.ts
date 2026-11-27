import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`缺少环境变量 ${name}，请复制 .env.example 为 .env 并填写`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  // 临时默认关闭登录/注册；恢复时在 .env 中设置 AUTH_ENABLED=true。
  authEnabled: process.env.AUTH_ENABLED === 'true',
  db: {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? 'root',
    password: required('DB_PASSWORD'),
    database: process.env.DB_NAME ?? 'flipfile',
  },
  jwtSecret: required('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  uploadDir: path.resolve(process.env.UPLOAD_DIR ?? 'uploads'),
  freeDailyLimit: Number(process.env.FREE_DAILY_LIMIT ?? 5),
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB ?? 10),
  /** 视觉大模型配置（PDF/图片 精准转 HTML），OpenAI 兼容协议 */
  vision: {
    // 优先 VISION_API_KEY，兼容旧的 MOONSHOT_API_KEY 命名
    apiKey: process.env.VISION_API_KEY ?? process.env.MOONSHOT_API_KEY ?? '',
    baseUrl: (process.env.VISION_BASE_URL ?? 'https://api.deepseek.com/v1').replace(/\/$/, ''),
    model: process.env.VISION_MODEL ?? 'deepseek-flash',
    maxPages: Number(process.env.PDF_TO_HTML_MAX_PAGES ?? 5),
  },
} as const;
