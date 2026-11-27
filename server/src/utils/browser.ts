import { promises as fs } from 'fs';
import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import { HttpError } from './httpError';

/** 浏览器可执行文件候选路径：env > Edge > Chrome（Windows 11 自带 Edge） */
const CANDIDATES = [
  process.env.BROWSER_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
].filter((x): x is string => Boolean(x));

let cached: string | null | undefined;

export async function findBrowser(): Promise<string | null> {
  if (cached !== undefined) return cached;
  for (const p of CANDIDATES) {
    // eslint-disable-next-line no-await-in-loop
    if (await fs.access(p).then(() => true, () => false)) {
      cached = p;
      return p;
    }
  }
  cached = null;
  return null;
}

/**
 * 用系统浏览器（Edge/Chrome 无头模式）渲染 HTML 字符串。
 * render 回调拿到 page 做输出（pdf / screenshot），浏览器实例自动关闭。
 *
 * 安全说明：通过 setContent 注入内容（无 file:// 基准路径），并用请求拦截
 * 禁止 file: 协议，避免渲染的 HTML 读取服务器本地文件；http(s)/data 资源正常加载。
 */
export async function renderHtml<T>(
  html: string,
  render: (page: Page) => Promise<T>,
): Promise<T> {
  const executablePath = await findBrowser();
  if (!executablePath) {
    throw new HttpError(503, 'HTML 渲染需要服务器安装 Edge 或 Chrome 浏览器，当前暂不可用');
  }
  let browser: Browser | null = null;
  try {
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ['--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      if (req.url().startsWith('file:')) void req.abort();
      else void req.continue();
    });
    await page.setViewport({ width: 1280, height: 720 });
    await page.setContent(html, { waitUntil: 'load', timeout: 30_000 });
    return await render(page);
  } catch (err) {
    if (err instanceof HttpError) throw err;
    console.error('[html render]', err);
    throw new HttpError(400, 'HTML 渲染失败，请检查上传的是否为有效的 HTML 文件');
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}
