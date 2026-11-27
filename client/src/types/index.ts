/** 转换工具配置（SEO 落地页由该表驱动） */
export interface Tool {
  /** 路由路径，如 /pdf-to-word */
  path: string;
  /** 工具 key，对应后端 /api/convert/:tool */
  key: string;
  /** 卡片短标题 */
  shortTitle: string;
  /** 页面 H1 标题 */
  title: string;
  /** meta description */
  description: string;
  /** 允许的扩展名（小写含点） */
  accept: string[];
  /** 卡片图标（emoji） */
  badge: string;
  category: 'pdf' | 'image' | 'html';
  /** 落地页说明文案 */
  intro: string;
  /** "你还可能需要"内链（其他工具的 key） */
  related: string[];
  /** true = 仅登录用户可用（AI 类高成本功能） */
  requiresAuth?: boolean;
  /** AI 工具转换中的提示文案 */
  aiHint?: string;
}

/** 转换接口响应 */
export interface ConvertResponse {
  downloadUrl: string;
  filename: string;
  size: number;
  originalSize: number;
}

/** 登录/注册响应 */
export interface AuthResponse {
  token: string;
  username: string;
}
