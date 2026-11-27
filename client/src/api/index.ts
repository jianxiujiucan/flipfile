import { useAuthStore } from '../stores/auth';
import type { AuthResponse, ConvertResponse } from '../types';

const API_BASE = `${import.meta.env.BASE_URL}api`;

/** 把后端返回的根路径 API 地址转换为当前部署子路径下的地址。 */
function withBasePath(url: string): string {
  return url.startsWith('/api/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function parseError(res: Response): Promise<never> {
  let message = '请求失败，请稍后再试';
  try {
    const data = (await res.json()) as { message?: string };
    if (data.message) message = data.message;
  } catch {
    // 非 JSON 响应，用默认文案
  }
  throw new ApiError(message, res.status);
}

function authHeader(): Record<string, string> {
  const auth = useAuthStore();
  if (!auth.authEnabled) return {};
  return auth.token ? { Authorization: `Bearer ${auth.token}` } : {};
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res);
  return (await res.json()) as T;
}

export const authApi = {
  login(account: string, password: string): Promise<AuthResponse> {
    return postJson<AuthResponse>(`${API_BASE}/auth/login`, { account, password });
  },
  register(username: string, email: string, password: string): Promise<AuthResponse> {
    return postJson<AuthResponse>(`${API_BASE}/auth/register`, { username, email, password });
  },
};

/** 获取服务器当前年份，用于页脚版权信息。 */
export async function getServerYear(): Promise<number> {
  const res = await fetch(`${API_BASE}/site-info`);
  if (!res.ok) await parseError(res);
  const data = (await res.json()) as { currentYear: number };
  return data.currentYear;
}

/** 上传文件并转换，返回下载地址 */
export async function convertFile(
  tool: string,
  file: File,
  params: Record<string, string> = {},
): Promise<ConvertResponse> {
  const form = new FormData();
  form.append('file', file);
  for (const [k, v] of Object.entries(params)) form.append(k, v);

  const res = await fetch(`${API_BASE}/convert/${tool}`, {
    method: 'POST',
    headers: authHeader(),
    body: form,
  });
  if (!res.ok) await parseError(res);
  return (await res.json()) as ConvertResponse;
}

/** 触发浏览器下载 */
export function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = withBasePath(url);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
