import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

/** 外部程序探测结果缓存 */
const resolved = new Map<string, string | null>();

async function testBin(bin: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const p = spawn(bin, ['--version'], { stdio: 'ignore' });
      p.on('error', () => resolve(false));
      p.on('close', (code) => resolve(code === 0 || code === 1));
    } catch {
      resolve(false);
    }
  });
}

async function findInCandidates(key: string, candidates: string[]): Promise<string | null> {
  if (resolved.has(key)) return resolved.get(key)!;
  for (const bin of candidates) {
    // eslint-disable-next-line no-await-in-loop
    if (await testBin(bin)) {
      resolved.set(key, bin);
      return bin;
    }
  }
  resolved.set(key, null);
  return null;
}

/** 扫描 C:\Program Files\gs 下最新版本的 gswin64c.exe（Ghostscript 安装目录带版本号） */
async function scanGhostscriptDir(): Promise<string[]> {
  const root = 'C:\\Program Files\\gs';
  try {
    const entries = await fs.readdir(root);
    return entries
      .filter((e) => /^gs[\d.]+$/.test(e))
      .sort()
      .reverse()
      .map((e) => path.join(root, e, 'bin', 'gswin64c.exe'));
  } catch {
    return [];
  }
}

/** 查找 LibreOffice soffice：env > PATH > 常见安装目录 */
export async function findSoffice(): Promise<string | null> {
  const candidates = [
    process.env.SOFFICE_PATH,
    'soffice',
    'C:\\Program Files\\LibreOffice\\program\\soffice.exe',
    'C:\\Program Files (x86)\\LibreOffice\\program\\soffice.exe',
  ].filter((x): x is string => Boolean(x));
  return findInCandidates('soffice', candidates);
}

/** 查找 Ghostscript：env > PATH > 安装目录扫描 */
export async function findGhostscript(): Promise<string | null> {
  const candidates = [
    process.env.GS_PATH,
    'gswin64c',
    'gswin32c',
    'gs',
    ...(await scanGhostscriptDir()),
  ].filter((x): x is string => Boolean(x));
  return findInCandidates('gs', candidates);
}

/** 执行外部命令，失败时抛出包含 stderr/stdout 末尾内容的错误 */
export function runCommand(bin: string, args: string[], timeoutMs = 120_000): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    p.stdout.on('data', (d: Buffer) => {
      stdout += d.toString();
    });
    p.stderr.on('data', (d: Buffer) => {
      stderr += d.toString();
    });
    const timer = setTimeout(() => {
      p.kill();
      reject(new Error('转换超时，请重试'));
    }, timeoutMs);
    p.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    p.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else {
        // LibreOffice 等程序常把错误打到 stdout，两者都带上便于排查
        const detail = (stderr || stdout).trim().slice(-500);
        reject(new Error(detail || `转换程序异常退出（${code}）`));
      }
    });
  });
}
