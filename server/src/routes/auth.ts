import { Router } from 'express';
import bcrypt from 'bcryptjs';
import type { RowDataPacket } from 'mysql2';
import { execute, query } from '../db';
import { requireAuth, signToken } from '../middleware/auth';

const router = Router();

// 密码：8 位以上，必须同时包含字母和数字（需求文档要求）
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[\w一-龥]{2,32}$/;

interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  email: string;
  password_hash: string;
}

router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password } = (req.body ?? {}) as Record<string, string>;
    if (!username || !USERNAME_RE.test(username)) {
      res.status(400).json({ message: '用户名需为 2-32 位字母、数字、下划线或中文' });
      return;
    }
    if (!email || !EMAIL_RE.test(email)) {
      res.status(400).json({ message: '请输入正确的邮箱地址' });
      return;
    }
    if (!password || !PASSWORD_RE.test(password)) {
      res.status(400).json({ message: '密码需 8 位以上，且同时包含字母和数字' });
      return;
    }
    const exists = await query<UserRow>(
      'SELECT id, username, email, password_hash FROM users WHERE username = ? OR email = ? LIMIT 1',
      [username, email],
    );
    if (exists.length > 0) {
      res.status(409).json({
        message: exists[0].email === email ? '该邮箱已被注册' : '该用户名已被占用',
      });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, passwordHash],
    );
    const token = signToken({ id: Number(result.insertId), username });
    res.status(201).json({ token, username });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { account, password } = (req.body ?? {}) as Record<string, string>;
    if (!account || !password) {
      res.status(400).json({ message: '请输入账号和密码' });
      return;
    }
    // 支持邮箱或用户名登录
    const rows = await query<UserRow>(
      'SELECT id, username, email, password_hash FROM users WHERE email = ? OR username = ? LIMIT 1',
      [account, account],
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      res.status(401).json({ message: '账号或密码错误' });
      return;
    }
    const token = signToken({ id: user.id, username: user.username });
    res.json({ token, username: user.username });
  } catch (err) {
    next(err);
  }
});

/** 当前登录用户信息（前端刷新页面后恢复用户名显示） */
router.get('/me', requireAuth, (req, res) => {
  res.json({ id: req.user!.id, username: req.user!.username });
});

export default router;
