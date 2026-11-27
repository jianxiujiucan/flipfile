/**
 * FlipFile 桌面版主进程：
 * 1. 加载配置（server/.env）并注入环境变量
 * 2. 在进程内启动 Express 服务（API + 托管前端静态资源）
 * 3. 创建主窗口加载内置服务页面
 * 4. 接管下载：静默保存到系统"下载"目录
 */
const { app, BrowserWindow, dialog, shell } = require('electron');
const fs = require('fs');
const http = require('http');
const net = require('net');
const path = require('path');

const PORT_START = 17320; // 首选端口，被占用则递增重试
let mainWindow = null;

/** 解析 .env 并写入 process.env（不覆盖已存在的变量） */
function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}

/** 从 startPort 起探测可用端口 */
function findFreePort(startPort) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(findFreePort(startPort + 1)));
    server.once('listening', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
    server.listen(startPort, '127.0.0.1');
  });
}

/** 轮询等待内置服务就绪 */
function waitForServer(port, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(
        { host: '127.0.0.1', port, path: '/api/health', timeout: 1500 },
        (res) => {
          res.resume();
          if (res.statusCode === 200) resolve();
          else retry();
        },
      );
      req.on('error', retry);
      req.on('timeout', () => {
        req.destroy();
        retry();
      });
    };
    const retry = () => {
      if (Date.now() > deadline) reject(new Error('内置服务启动超时'));
      else setTimeout(attempt, 300);
    };
    attempt();
  });
}

/** 下载目录下生成不冲突的文件路径：name.ext → name (1).ext */
function uniqueSavePath(filePath) {
  if (!fs.existsSync(filePath)) return filePath;
  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const base = path.basename(filePath, ext);
  for (let i = 1; ; i++) {
    const candidate = path.join(dir, `${base} (${i})${ext}`);
    if (!fs.existsSync(candidate)) return candidate;
  }
}

/** 接管下载：静默保存到系统"下载"文件夹（与网页版"自动下载"行为一致） */
function setupDownloadHandler(webContents) {
  webContents.session.on('will-download', (_event, item) => {
    const filename = item.getFilename() || `flipfile-${Date.now()}`;
    const savePath = uniqueSavePath(path.join(app.getPath('downloads'), filename));
    item.setSavePath(savePath);
    item.once('done', (_e, state) => {
      if (state === 'completed' && mainWindow) {
        // 任务栏图标闪烁提示下载完成（不打断用户）
        mainWindow.flashFrame(true);
        setTimeout(() => mainWindow && mainWindow.flashFrame(false), 1500);
      }
    });
  });
}

async function bootstrap() {
  const isPackaged = app.isPackaged;
  const rootDir = isPackaged ? process.resourcesPath : path.join(__dirname, '..');
  const serverDir = path.join(rootDir, 'server');

  // 1. 配置：优先读 server/.env，缺失的关键配置给出明确提示
  loadEnvFile(path.join(serverDir, '.env'));
  const missing = ['DB_PASSWORD', 'JWT_SECRET'].filter((k) => !process.env[k]);
  if (missing.length > 0) {
    dialog.showErrorBox(
      'FlipFile 配置缺失',
      `缺少配置项：${missing.join('、')}\n请检查 server/.env 是否存在并填写完整。`,
    );
    app.exit(1);
    return;
  }

  // 2. 内置服务端口与产物目录（用户数据目录，避免安装目录只读问题）
  const port = await findFreePort(PORT_START);
  process.env.PORT = String(port);
  process.env.UPLOAD_DIR = path.join(app.getPath('userData'), 'uploads');

  // 3. 进程内启动 Express（托管 /api 与前端静态资源）
  require(path.join(serverDir, 'dist', 'index.js'));
  await waitForServer(port);

  // 4. 主窗口：最小宽 1200，自带最大化/最小化/关闭
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 1200,
    minHeight: 780,
    title: 'FlipFile 文件转换工具',
    autoHideMenuBar: true,
    backgroundColor: '#f7f8fc',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.once('ready-to-show', () => mainWindow && mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  setupDownloadHandler(mainWindow.webContents);

  // 外部链接交给系统浏览器打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) && !url.startsWith(`http://127.0.0.1:${port}`)) {
      void shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  await mainWindow.loadURL(`http://127.0.0.1:${port}`);
}

// 单实例：重复启动时聚焦已有窗口
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(bootstrap).catch((err) => {
    console.error('[flipfile] 启动失败:', err);
    dialog.showErrorBox('FlipFile 启动失败', String(err && err.message ? err.message : err));
    app.exit(1);
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
