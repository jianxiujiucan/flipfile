import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface AuthPayload {
  id: number;
  username: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
}

/** 解析 JWT，有 token 则挂载 req.user，无 token/无效 token 按游客处理（不强制登录） */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!config.authEnabled) {
    next();
    return;
  }
  const token = extractToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, config.jwtSecret) as AuthPayload;
    } catch {
      // token 无效或过期：按未登录处理
    }
  }
  next();
}

/** 必须登录，否则 401 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  optionalAuth(req, res, () => {
    if (!req.user) {
      res.status(401).json({ message: '请先登录' });
      return;
    }
    next();
  });
}

export function signToken(payload: AuthPayload): string {
  const options: jwt.SignOptions = {
    expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  };
  return jwt.sign(payload, config.jwtSecret, options);
}
