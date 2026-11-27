import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2';
import { query } from '../db';
import { config } from '../config';

interface CountRow extends RowDataPacket {
  cnt: number;
}

/**
 * 免费额度：每天限 N 次（FREE_DAILY_LIMIT），设为 0 表示不限制。
 * 已登录按 user_id 统计，未登录按 IP 统计（conversion_logs 表）。
 * 放在 multer 之前，超限直接 429，避免白读文件。
 */
export async function quota(req: Request, res: Response, next: NextFunction): Promise<void> {
  // 不限次数：直接放行，也不查库
  if (config.freeDailyLimit <= 0) {
    next();
    return;
  }
  try {
    const ip = req.ip ?? 'unknown';
    let rows: CountRow[];
    if (req.user) {
      rows = await query<CountRow>(
        'SELECT COUNT(*) AS cnt FROM conversion_logs WHERE user_id = ? AND created_at >= CURDATE()',
        [req.user.id],
      );
    } else {
      rows = await query<CountRow>(
        'SELECT COUNT(*) AS cnt FROM conversion_logs WHERE user_id IS NULL AND ip = ? AND created_at >= CURDATE()',
        [ip],
      );
    }
    if (Number(rows[0]?.cnt ?? 0) >= config.freeDailyLimit) {
      res.status(429).json({
        message: `今日免费次数已用完（每天 ${config.freeDailyLimit} 次），请明天再来`,
      });
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
}
