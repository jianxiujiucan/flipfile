import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { findSoffice, runCommand } from '../../utils/externalBin';
import { HttpError } from '../../utils/httpError';
import { baseName } from './image';
import type { Converter, ConverterOutput } from './types';

const MIME_DOCX =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

// LibreOffice 默认用户 profile 不支持并发实例（--env:UserInstallation 在部分
// Windows 环境下会静默失败），这里用进程内队列串行化所有 soffice 调用。
let sofficeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = sofficeQueue.then(job, job);
  sofficeQueue = run.catch(() => {});
  return run;
}

/**
 * 调用 LibreOffice 做 PDF ↔ Word 转换（headless 模式）。
 * 需要服务器安装 LibreOffice，见 README「外部依赖」。
 */
async function sofficeConvert(
  buffer: Buffer,
  fromExt: string,
  toExt: 'pdf' | 'docx',
  originalName: string,
  inFilter?: string,
): Promise<ConverterOutput> {
  const soffice = await findSoffice();
  if (!soffice) {
    throw new HttpError(
      503,
      'PDF 与 Word 互转需要服务器安装 LibreOffice（部署文档见 README），当前暂不可用',
    );
  }
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'flipfile-'));
  try {
    const input = path.join(dir, `input${fromExt}`);
    await fs.writeFile(input, buffer);
    const args = ['--headless', '--norestore'];
    // PDF 默认被 Draw 打开，而 Draw 没有 docx 导出过滤器；
    // 强制用 Writer 导入 PDF（LibreOffice 25.2+ 的 writer_pdf_import）才能导出 Word
    if (inFilter) args.push(`--infilter=${inFilter}`);
    args.push('--convert-to', toExt, '--outdir', dir, input);
    await enqueue(() => runCommand(soffice, args));
    const out = await fs.readFile(path.join(dir, `input.${toExt}`));
    return {
      buffer: out,
      filename: `${baseName(originalName)}.${toExt}`,
      mime: toExt === 'pdf' ? 'application/pdf' : MIME_DOCX,
    };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

export const pdfToWord: Converter = {
  acceptExts: ['.pdf'],
  convert: ({ buffer, originalName }) =>
    sofficeConvert(buffer, '.pdf', 'docx', originalName, 'writer_pdf_import'),
};

export const wordToPdf: Converter = {
  acceptExts: ['.doc', '.docx'],
  convert: ({ buffer, originalName }) =>
    sofficeConvert(buffer, path.extname(originalName).toLowerCase(), 'pdf', originalName),
};
