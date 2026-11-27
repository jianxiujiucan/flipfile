import { renderHtml } from '../../utils/browser';
import { HttpError } from '../../utils/httpError';
import { baseName } from './image';
import type { Converter } from './types';

/** HTML 转 PDF：无头浏览器渲染后打印为 A4 PDF（保留背景色） */
export const htmlToPdf: Converter = {
  acceptExts: ['.html', '.htm'],
  async convert({ buffer, originalName }) {
    const html = buffer.toString('utf8');
    const pdf = await renderHtml(html, (page) =>
      page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '15mm', bottom: '15mm', left: '12mm', right: '12mm' },
      }),
    );
    return {
      buffer: Buffer.from(pdf),
      filename: `${baseName(originalName)}.pdf`,
      mime: 'application/pdf',
    };
  },
};

/** HTML 转图片：无头浏览器渲染后，仅截取 id="page" 元素区域为 PNG（无该元素则退化为整页截图） */
export const htmlToPng: Converter = {
  acceptExts: ['.html', '.htm'],
  async convert({ buffer, originalName }) {
    const html = buffer.toString('utf8');
    const png = await renderHtml(html, async (page) => {
      const target = await page.$('#page');
      if (!target) {
        // 页面中没有 #page 元素：退化为整页截图
        return page.screenshot({ fullPage: true, type: 'png' });
      }
      // border-box（不含 margin），文档坐标
      const box = await target.boundingBox();
      await target.dispose();
      if (!box || box.width < 1 || box.height < 1) {
        throw new HttpError(400, '页面中 id="page" 的元素不可见或尺寸为 0，无法转为图片');
      }
      if (box.height > 16000) {
        throw new HttpError(400, 'id="page" 的元素内容过长（超过 16000px），请拆分后再试');
      }
      // captureBeyondViewport 允许截取超出视口的区域，保证长内容完整
      return page.screenshot({
        type: 'png',
        captureBeyondViewport: true,
        clip: {
          x: Math.max(0, box.x),
          y: Math.max(0, box.y),
          width: Math.ceil(box.width),
          height: Math.ceil(box.height),
        },
      });
    });
    return {
      buffer: Buffer.from(png),
      filename: `${baseName(originalName)}.png`,
      mime: 'image/png',
    };
  },
};
