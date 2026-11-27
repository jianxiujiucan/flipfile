import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { findGhostscript, runCommand } from '../../utils/externalBin';
import { HttpError } from '../../utils/httpError';
import { baseName } from './image';
import type { Converter } from './types';

/**
 * PDF 压缩：调用 Ghostscript 重排（/ebook 档位，150dpi，体积与清晰度的平衡点）。
 * 需要服务器安装 Ghostscript，见 README「外部依赖」。
 */
export const pdfCompress: Converter = {
  acceptExts: ['.pdf'],
  async convert({ buffer, originalName }) {
    const gs = await findGhostscript();
    if (!gs) {
      throw new HttpError(
        503,
        'PDF 压缩需要服务器安装 Ghostscript（部署文档见 README），当前暂不可用',
      );
    }
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'flipfile-'));
    try {
      const input = path.join(dir, 'input.pdf');
      const output = path.join(dir, 'output.pdf');
      await fs.writeFile(input, buffer);
      await runCommand(gs, [
        '-sDEVICE=pdfwrite',
        '-dCompatibilityLevel=1.4',
        '-dPDFSETTINGS=/ebook',
        '-dNOPAUSE',
        '-dQUIET',
        '-dBATCH',
        `-sOutputFile=${output}`,
        input,
      ]);
      const out = await fs.readFile(output);
      return {
        buffer: out,
        filename: `${baseName(originalName)}-compressed.pdf`,
        mime: 'application/pdf',
      };
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
};
