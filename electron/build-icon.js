/**
 * 生成 electron/icon.ico：
 * 用 server/node_modules 里的 sharp 把内嵌 SVG 渲染成 256x256 PNG，
 * 再按 ICO 容器格式（内嵌 PNG，Windows Vista+ 支持）打包。
 * 失败时退出码为 0 —— 打包流程会回退到 Electron 默认图标。
 */
const fs = require('fs');
const path = require('path');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
  <rect x="8" y="8" width="240" height="240" rx="48" fill="#4f6ef7"/>
  <path d="M80 52h72l32 32v116a10 10 0 0 1-10 10H80a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10z" fill="#ffffff"/>
  <path d="M152 52l32 32h-26a6 6 0 0 1-6-6V52z" fill="#c7d2fe"/>
  <rect x="92" y="118" width="72" height="11" rx="5.5" fill="#4f6ef7"/>
  <rect x="92" y="141" width="72" height="11" rx="5.5" fill="#8ba2f9"/>
  <rect x="92" y="164" width="50" height="11" rx="5.5" fill="#c0cdf9"/>
</svg>`;

async function main() {
  const sharp = require(path.join(__dirname, '..', 'server', 'node_modules', 'sharp'));
  const png = await sharp(Buffer.from(svg)).png().toBuffer();

  // ICONDIR（6 字节）+ ICONDIRENTRY（16 字节）+ PNG 数据
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // 保留
  header.writeUInt16LE(1, 2); // 类型：1 = ICO
  header.writeUInt16LE(1, 4); // 图像数量

  const entry = Buffer.alloc(16);
  entry.writeUInt8(0, 0); // 宽度：0 表示 256
  entry.writeUInt8(0, 1); // 高度：0 表示 256
  entry.writeUInt8(0, 2); // 调色板颜色数
  entry.writeUInt8(0, 3); // 保留
  entry.writeUInt16LE(1, 4); // 颜色平面
  entry.writeUInt16LE(32, 6); // 位深
  entry.writeUInt32LE(png.length, 8); // 图像数据大小
  entry.writeUInt32LE(22, 12); // 数据偏移 = 6 + 16

  const out = path.join(__dirname, 'icon.ico');
  fs.writeFileSync(out, Buffer.concat([header, entry, png]));
  console.log(`已生成 ${out}（${png.length} 字节 PNG）`);
}

main().catch((err) => {
  console.error(`图标生成失败，将使用默认图标：${err.message}`);
  process.exit(0);
});
