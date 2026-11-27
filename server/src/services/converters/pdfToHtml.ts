import { promises as fs } from 'fs';
import { PDFDocument } from 'pdf-lib';
import { config } from '../../config';
import { HttpError } from '../../utils/httpError';
import { cleanupRenderDir, renderPdfPages } from '../../utils/pdfRender';
import { baseName } from './image';
import type { Converter } from './types';
import { assertVisionConfigured, buildHtmlDocument, recognizeImage } from './vision';

/**
 * PDF 精准转 HTML（高级功能）：
 * Ghostscript 渲染页面 → Kimi 视觉大模型逐页识别 → 合并为单个 HTML 文件。
 * 仅登录用户可用，受每日免费额度与页数上限约束。
 */
export const pdfToHtml: Converter = {
  acceptExts: ['.pdf'],
  requiresAuth: true,
  async convert({ buffer, originalName }) {
    assertVisionConfigured();

    // 页数上限控制成本（pdf-lib 纯 JS 数页，不消耗模型调用）
    const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const pageCount = pdf.getPageCount();
    if (pageCount > config.vision.maxPages) {
      throw new HttpError(
        400,
        `AI 转换单次最多支持 ${config.vision.maxPages} 页，当前 PDF 共 ${pageCount} 页，请拆分后再试`,
      );
    }

    const { dir, pages } = await renderPdfPages(buffer, { device: 'png16m', ext: 'png' });
    try {
      const fragments: string[] = [];
      // 串行识别，避免触发模型限流
      for (const [i, pagePath] of pages.entries()) {
        const imageBuffer = await fs.readFile(pagePath);
        // eslint-disable-next-line no-await-in-loop
        fragments.push(await recognizeImage(imageBuffer, `第 ${i + 1} 页`, '张 PDF 页面的渲染图'));
      }
      const html = buildHtmlDocument(fragments, baseName(originalName));
      return {
        buffer: Buffer.from(html, 'utf8'),
        filename: `${baseName(originalName)}.html`,
        mime: 'text/html',
      };
    } finally {
      await cleanupRenderDir(dir);
    }
  },
};
