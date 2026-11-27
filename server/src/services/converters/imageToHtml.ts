import sharp from 'sharp';
import { baseName } from './image';
import type { Converter } from './types';
import { assertVisionConfigured, buildHtmlDocument, recognizeImage } from './vision';

/**
 * 图片转 HTML（高级功能）：
 * 图片统一归一化为 PNG → Kimi 视觉大模型识别 → 输出单个 HTML 文件。
 * 适合把文档照片、网页截图、海报等转成可编辑网页。
 * 仅登录用户可用，受每日免费额度约束。
 */
export const imageToHtml: Converter = {
  acceptExts: ['.jpg', '.jpeg', '.png', '.webp'],
  requiresAuth: true,
  async convert({ buffer, originalName }) {
    assertVisionConfigured();

    // 统一转 PNG，规避个别格式/编码不被模型接口接受的情况
    const png = await sharp(buffer).png().toBuffer();
    const fragment = await recognizeImage(png, '图片', '张图片（可能是文档照片、截图或海报）');
    const html = buildHtmlDocument([fragment], baseName(originalName));
    return {
      buffer: Buffer.from(html, 'utf8'),
      filename: `${baseName(originalName)}.html`,
      mime: 'text/html',
    };
  },
};
