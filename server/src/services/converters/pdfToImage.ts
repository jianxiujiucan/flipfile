import archiver from 'archiver';
import { promises as fs } from 'fs';
import path from 'path';
import { cleanupRenderDir, renderPdfPages } from '../../utils/pdfRender';
import { baseName } from './image';
import type { Converter, ConverterOutput } from './types';

/** 多个图片文件打包为 zip（内存中生成） */
function zipFiles(files: { path: string; name: string }[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 6 } });
    const chunks: Buffer[] = [];
    archive.on('data', (chunk: Buffer) => chunks.push(chunk));
    archive.on('end', () => resolve(Buffer.concat(chunks)));
    archive.on('error', reject);
    for (const f of files) archive.file(f.path, { name: f.name });
    void archive.finalize();
  });
}

/**
 * PDF 转图片：Ghostscript 逐页渲染（150dpi）。
 * 单页直接返回图片；多页打包 zip。
 * 需要服务器安装 Ghostscript，见 README「外部依赖」。
 */
function makePdfToImageConverter(device: 'jpeg' | 'png16m', ext: 'jpg' | 'png'): Converter {
  return {
    acceptExts: ['.pdf'],
    async convert({ buffer, originalName }) {
      const { dir, pages } = await renderPdfPages(buffer, { device, ext });
      try {
        const base = baseName(originalName);
        if (pages.length === 1) {
          return {
            buffer: await fs.readFile(pages[0]),
            filename: `${base}.${ext}`,
            mime: `image/${ext === 'jpg' ? 'jpeg' : 'png'}`,
          };
        }
        const zip = await zipFiles(
          pages.map((p, i) => ({
            path: p,
            name: `${base}-${String(i + 1).padStart(3, '0')}.${ext}`,
          })),
        );
        return {
          buffer: zip,
          filename: `${base}-images.zip`,
          mime: 'application/zip',
        };
      } finally {
        await cleanupRenderDir(dir);
      }
    },
  };
}

export const pdfToJpg = makePdfToImageConverter('jpeg', 'jpg');
