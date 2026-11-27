import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { findGhostscript, runCommand } from './externalBin';
import { HttpError } from './httpError';

/**
 * 用 Ghostscript 把 PDF 逐页渲染为图片（150dpi），返回排序后的页面文件路径。
 * 调用方负责清理返回文件所在的临时目录。
 */
export async function renderPdfPages(
  buffer: Buffer,
  options: { device?: 'png16m' | 'jpeg'; ext?: 'png' | 'jpg'; dpi?: number } = {},
): Promise<{ dir: string; pages: string[] }> {
  const gs = await findGhostscript();
  if (!gs) {
    throw new HttpError(503, '该功能需要服务器安装 Ghostscript（部署文档见 README），当前暂不可用');
  }
  const device = options.device ?? 'png16m';
  const ext = options.ext ?? (device === 'jpeg' ? 'jpg' : 'png');
  const dpi = options.dpi ?? 150;

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'flipfile-render-'));
  try {
    const input = path.join(dir, 'input.pdf');
    await fs.writeFile(input, buffer);
    const args = [
      `-sDEVICE=${device}`,
      `-r${dpi}`,
      '-dNOPAUSE',
      '-dQUIET',
      '-dBATCH',
      `-sOutputFile=${path.join(dir, `page-%03d.${ext}`)}`,
      input,
    ];
    if (device === 'jpeg') args.splice(2, 0, '-dJPEGQ=85');
    await runCommand(gs, args);

    const pages = (await fs.readdir(dir))
      .filter((f) => f.startsWith('page-') && f.endsWith(`.${ext}`))
      .sort()
      .map((f) => path.join(dir, f));
    if (pages.length === 0) throw new HttpError(400, 'PDF 内容为空或无法解析');
    return { dir, pages };
  } catch (err) {
    await fs.rm(dir, { recursive: true, force: true });
    throw err;
  }
}

/** 清理 renderPdfPages 创建的临时目录 */
export async function cleanupRenderDir(dir: string): Promise<void> {
  await fs.rm(dir, { recursive: true, force: true });
}
