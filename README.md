# FlipFile — 免费在线文件转换工具

Vue 3 + TypeScript + Express + MySQL 实现的在线文件转换工具 MVP。

**功能**：PDF↔Word、PDF↔图片、JPG/PNG/WEBP 互转、图片压缩、PDF 压缩、**PDF 转 HTML（AI 视觉识别，高级功能）**。
**特点**：打开即用、免注册（可登录）、不限转换次数 / 单文件 10MB、转换完成后文件自动删除（隐私优先）、每个工具独立 SEO 落地页。

## AI 功能：PDF / 图片 精准转 HTML

通过视觉大模型识别内容（文字、表格、排版），输出语义化 HTML。使用 OpenAI 兼容协议，可对接任何兼容的视觉模型服务。

- **PDF 转 HTML**（`/pdf-to-html`）：Ghostscript 渲染页面 → 逐页调用视觉模型 → 合并为单个 HTML 文件，单次最多 5 页
- **图片转 HTML**（`/image-to-html`）：JPG/PNG/WEBP 归一化为 PNG 后直接调视觉模型，适合文档照片、截图、海报转网页

**使用门槛**：仅登录用户，占用每日免费额度（PDF 版额外限制单次最多 5 页）。
**配置**：在 `server/.env` 中填入 `VISION_API_KEY`、`VISION_BASE_URL`、`VISION_MODEL`。已实测可用：
- Kimi For Coding：`VISION_BASE_URL=https://api.kimi.com/coding/v1`，`VISION_MODEL=kimi-for-coding`
- DeepSeek：`VISION_BASE_URL=https://api.deepseek.com/v1`，`VISION_MODEL=deepseek-flash`

**已知限制**：v1 不抽取图片二进制，图片位置输出 `<figure>` 占位（含描述）；复杂排版还原度取决于模型能力；思考型模型（如 kimi-for-coding）单页约需 45 秒，多页 PDF 总耗时按比例增加。

## HTML 转 PDF / 图片

HTML 文件用**系统浏览器（Edge/Chrome）无头模式**渲染后输出 PDF（A4）或整页 PNG 长图，CSS 样式 1:1 还原。是 AI 生成的 HTML 的天然下游：`PDF → AI → HTML → PDF/图片`。

- 零额外依赖：Windows 自带 Edge 即可（也可在 `.env` 用 `BROWSER_PATH` 指定 Chrome）
- 安全：渲染时拦截 `file://` 协议请求，HTML 无法读取服务器本地文件；外部 http(s) 资源正常加载

## 目录结构

```
flipfile/
├── client/   # 前端：Vue 3 + TS + Vite + Pinia + Vue Router（手写 CSS）
└── server/   # 后端：Express + TS + mysql2 + sharp + JWT
```

## 快速开始

### 1. 准备数据库

```bash
mysql -u root -p < server/sql/schema.sql
```

### 2. 启动后端（端口 3000）

```bash
cd server
npm install
cp .env.example .env   # 填写 DB_PASSWORD 和 JWT_SECRET
npm run dev
```

### 3. 启动前端（端口 5173，已配置 /api 代理）

```bash
cd client
npm install
npm run dev
```

浏览器打开 http://localhost:5173

### 生产部署

```bash
cd client && npm run build   # 产物输出到 client/dist
cd server && npm run build && npm start   # 后端会托管 client/dist
```

### 桌面版（Windows exe）

基于 Electron：主进程内置启动 Express 服务并加载页面，窗口最小宽度 1200，左侧为可折叠的工具菜单栏（PDF / 图片 / HTML）。

```bash
npm install          # 安装 electron / electron-builder（项目根目录）
npm start            # 开发方式运行桌面版（自动先构建前后端）
npm run dist         # 打包：产物 release/FlipFile-便携版.exe（单文件，双击即用）
```

说明：
- exe 仍需本机 MySQL 运行（与网页版一致，用于登录与每日额度统计）
- 下载的转换结果静默保存到系统「下载」文件夹，重名自动加 `(1)` 后缀
- 国内网络打包建议带镜像：`ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`、`ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/`
- 图标由 `npm run icon` 自动生成（`electron/icon.ico`）

## 外部依赖（PDF 类功能需要）

图片类功能（图片互转、图片压缩、图片转 PDF）为纯 npm 实现，开箱即用。
以下 PDF 类功能依赖外部软件，**未安装时接口返回友好错误提示，不影响其他功能**：

| 功能 | 依赖 |
|---|---|
| PDF ↔ Word | LibreOffice |
| PDF 压缩、PDF 转 JPG | Ghostscript |

### Windows 安装

```bash
# LibreOffice（安装后自动包含 soffice 命令）
winget install --id TheDocumentFoundation.LibreOffice -e
```

**Ghostscript**：不在 winget 仓库中，需手动下载安装包（约 30MB，一路下一步即可）：
https://ghostscript.com/releases/gsdnld.html → 选 `gs10xxxw64.exe`（64 位）。

也可手动下载 [LibreOffice](https://www.libreoffice.org/download/)。

如果安装后命令不在 PATH，可在 `server/.env` 中显式指定：

```
SOFFICE_PATH=C:\Program Files\LibreOffice\program\soffice.exe
GS_PATH=C:\Program Files\gs\gs10.04.0\bin\gswin64c.exe
```

## API 一览

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /api/auth/register | 注册（用户名 + 邮箱 + 密码，密码需 8 位以上含字母数字） |
| POST | /api/auth/login | 登录（邮箱或用户名 + 密码），返回 JWT |
| GET | /api/auth/me | 当前登录用户信息 |
| POST | /api/convert/:tool | 上传文件并转换（multipart，字段名 `file`），返回 10 分钟内可重试的下载地址 |
| GET | /api/download/:id | 下载转换结果，支持 Range 请求和失败重试 |

工具 key：`pdf-to-word`、`word-to-pdf`、`pdf-to-jpg`、`jpg-to-pdf`、`jpg-to-png`、`png-to-jpg`、`png-to-webp`、`webp-to-png`、`image-compress`、`pdf-compress`、`pdf-to-html`（AI，需登录）、`image-to-html`（AI，需登录）、`html-to-pdf`、`html-to-png`。

## 隐私设计

- 上传的原始文件只驻留内存，不落盘
- 转换产物保留 **10 分钟**，到期自动删除
- 兜底：每 5 分钟扫描清理超过 10 分钟的残留文件

## 后续规划（需求文档第四、五节）

- 会员体系：¥9.9/月，不限次数、50MB、批量、OCR
- 广告位预留（Google AdSense 或国内等效平台）
- SEO 优化：更多长尾词落地页（如 heic-to-jpg）
