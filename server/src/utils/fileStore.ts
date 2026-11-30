import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import { config } from '../config';

const TTL_MS = 10 * 60 * 1000; // 转换产物保留 10 分钟，逾期自动删除

export interface StoredFile {
  filePath: string;
  filename: string;
  mime: string;
  expiresAt: number;
}

const store = new Map<string, StoredFile>();

/** 转换结果写入临时目录，返回有效期内可重试的下载 id */
export async function saveResult(
  buffer: Buffer,
  filename: string,
  mime: string,
): Promise<{ id: string; size: number }> {
  await fs.mkdir(config.uploadDir, { recursive: true });
  const id = crypto.randomUUID();
  const filePath = path.join(config.uploadDir, id);
  await fs.writeFile(filePath, buffer);
  store.set(id, { filePath, filename, mime, expiresAt: Date.now() + TTL_MS });
  return { id, size: buffer.length };
}

/** 读取下载信息；保留记录以支持手机下载管理器的 Range 请求和失败重试。 */
export function getResult(id: string): StoredFile | null {
  const entry = store.get(id);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    store.delete(id);
    void fs.unlink(entry.filePath).catch(() => {});
    return null;
  }
  return entry;
}

export async function removeFile(entry: StoredFile): Promise<void> {
  await fs.unlink(entry.filePath).catch(() => {});
}

/**
 * 隐私兜底清理：
 * 1. 删除 Map 中过期未下载的产物
 * 2. 删除 uploads 目录中超过 10 分钟的孤儿文件（进程重启后 Map 丢失的情况）
 */
export async function sweepExpired(): Promise<void> {
  const now = Date.now();
  for (const [id, entry] of store) {
    if (entry.expiresAt <= now) {
      store.delete(id);
      await removeFile(entry);
    }
  }
  try {
    const files = await fs.readdir(config.uploadDir);
    for (const f of files) {
      const fp = path.join(config.uploadDir, f);
      const stat = await fs.stat(fp).catch(() => null);
      if (stat?.isFile() && now - stat.mtimeMs > TTL_MS) {
        await fs.unlink(fp).catch(() => {});
      }
    }
  } catch {
    // 目录不存在等情况忽略
  }
}
