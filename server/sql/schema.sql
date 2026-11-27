-- FlipFile 数据库初始化脚本
-- 使用方式：mysql -u root -p < sql/schema.sql

CREATE DATABASE IF NOT EXISTS flipfile
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE flipfile;

-- 用户表：邮箱用于后期找回密码
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(32) NOT NULL UNIQUE COMMENT '用户名',
  email VARCHAR(128) NOT NULL UNIQUE COMMENT '邮箱（找回密码用）',
  password_hash VARCHAR(255) NOT NULL COMMENT 'bcrypt 哈希',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB COMMENT = '用户表';

-- 转换记录：用于免费额度统计（每天 5 次）
CREATE TABLE IF NOT EXISTS conversion_logs (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NULL COMMENT '登录用户 id，未登录为 NULL',
  ip VARCHAR(45) NOT NULL COMMENT '未登录时按 IP 统计',
  tool VARCHAR(32) NOT NULL COMMENT '工具标识，如 pdf-to-word',
  file_size INT UNSIGNED NOT NULL COMMENT '原始文件大小（字节）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ip_day (ip, created_at),
  INDEX idx_user_day (user_id, created_at)
) ENGINE = InnoDB COMMENT = '转换记录（额度统计）';
