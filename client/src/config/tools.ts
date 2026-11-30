import type { Tool } from "../types";

/**
 * 全部工具配置表：路由、页面文案、后端转换器都由这张表驱动。
 * 新增工具只需在这里加一条 + 后端注册一个 converter。
 */
export const tools: Tool[] = [
  {
    path: "/pdf-to-word",
    key: "pdf-to-word",
    shortTitle: "PDF 转 Word",
    title: "PDF 转 Word 在线免费",
    description:
      "PDF 转 Word 在线免费版，无需注册，上传即转，格式不乱码。文件转换完成后自动删除，保护隐私。",
    accept: [".pdf"],
    badge: "📄",
    category: "pdf",
    intro:
      "把 PDF 文档转换成可编辑的 Word（.docx）文件，保留原有排版。上传后自动开始转换，转换完成后即可下载，临时结果到期自动删除。",
    related: ["word-to-pdf", "pdf-compress", "pdf-to-jpg"],
  },
  {
    path: "/word-to-pdf",
    key: "word-to-pdf",
    shortTitle: "Word 转 PDF",
    title: "Word 转 PDF 在线免费",
    description:
      "Word 转 PDF 在线免费工具，支持 doc / docx，无需注册，转换后文件自动删除，安全隐私。",
    accept: [".doc", ".docx"],
    badge: "📝",
    category: "pdf",
    intro:
      "把 Word 文档（doc / docx）转换成 PDF，排版固定、跨设备不乱。打开即用，无需安装软件也无需注册。",
    related: ["pdf-to-word", "pdf-compress", "jpg-to-pdf"],
  },
  {
    path: "/pdf-to-jpg",
    key: "pdf-to-jpg",
    shortTitle: "PDF 转 JPG",
    title: "PDF 转 JPG 图片在线免费",
    description:
      "PDF 转 JPG 图片在线免费，逐页高清导出，多页自动打包下载。无需注册，文件转换后自动删除。",
    accept: [".pdf"],
    badge: "🖼️",
    category: "pdf",
    intro:
      "把 PDF 每一页渲染成高清 JPG 图片，单页直接下载，多页自动打包成 zip。适合提取 PDF 中的页面用于分享或存档。",
    related: ["jpg-to-pdf", "pdf-to-word", "image-compress"],
  },
  {
    path: "/jpg-to-pdf",
    key: "jpg-to-pdf",
    shortTitle: "图片转 PDF",
    title: "JPG 图片转 PDF 在线免费",
    description:
      "JPG / PNG / WEBP 图片转 PDF 在线免费工具，打开即用无需注册，转换完成后文件自动删除。",
    accept: [".jpg", ".jpeg", ".png", ".webp"],
    badge: "📑",
    category: "pdf",
    intro:
      "把 JPG、PNG、WEBP 图片一键转成 PDF 文件，保持原始尺寸和清晰度，方便打印、归档与分享。",
    related: ["pdf-to-jpg", "jpg-to-png", "image-compress"],
  },
  {
    path: "/jpg-to-png",
    key: "jpg-to-png",
    shortTitle: "JPG 转 PNG",
    title: "JPG 转 PNG 在线免费",
    description:
      "JPG 转 PNG 在线免费工具，无损转换，无需注册，3 秒内开始转换，文件转换后自动删除。",
    accept: [".jpg", ".jpeg"],
    badge: "🔄",
    category: "image",
    intro:
      "把 JPG 图片转换为 PNG 格式，画质无损。打开即用，无需注册登录，转换完成立即下载。",
    related: ["png-to-jpg", "png-to-webp", "image-compress"],
  },
  {
    path: "/png-to-jpg",
    key: "png-to-jpg",
    shortTitle: "PNG 转 JPG",
    title: "PNG 转 JPG 在线免费",
    description:
      "PNG 转 JPG 在线免费工具，透明背景自动填充白色，体积更小。无需注册，文件自动删除。",
    accept: [".png"],
    badge: "🔁",
    category: "image",
    intro:
      "把 PNG 图片转成体积更小的 JPG，透明区域自动填充为白色背景，适合上传到只支持 JPG 的平台。",
    related: ["jpg-to-png", "webp-to-png", "image-compress"],
  },
  {
    path: "/png-to-webp",
    key: "png-to-webp",
    shortTitle: "PNG 转 WEBP",
    title: "PNG 转 WEBP 在线免费",
    description:
      "PNG 转 WEBP 在线免费工具，体积平均减小 70%，网页加载更快。无需注册，隐私安全。",
    accept: [".png"],
    badge: "⚡",
    category: "image",
    intro:
      "WEBP 是新一代图片格式，同等画质下体积远小于 PNG，适合网站加速。上传 PNG 一键转换。",
    related: ["webp-to-png", "jpg-to-png", "image-compress"],
  },
  {
    path: "/webp-to-png",
    key: "webp-to-png",
    shortTitle: "WEBP 转 PNG",
    title: "WEBP 转 PNG 在线免费",
    description:
      "WEBP 转 PNG 在线免费工具，解决 WEBP 图片无法打开、无法编辑的问题。无需注册，即用即走。",
    accept: [".webp"],
    badge: "🧩",
    category: "image",
    intro:
      "下载的 WEBP 图片打不开、无法插入文档？转成兼容性最好的 PNG 格式，一键搞定。",
    related: ["png-to-webp", "webp-to-png", "jpg-to-png"],
  },
  {
    path: "/image-compress",
    key: "image-compress",
    shortTitle: "图片压缩",
    title: "图片压缩在线免费",
    description:
      "图片压缩在线免费工具，支持 JPG / PNG / WEBP，画质可调，体积大幅减小。无需注册，文件自动删除。",
    accept: [".jpg", ".jpeg", ".png", ".webp"],
    badge: "🗜️",
    category: "image",
    intro:
      "在不明显损失画质的前提下大幅减小图片体积，支持 JPG、PNG、WEBP，压缩质量可自由调节。适合网页上传、邮件附件、微信发送等场景。",
    related: ["png-to-webp", "jpg-to-png", "pdf-compress"],
  },
  {
    path: "/pdf-compress",
    key: "pdf-compress",
    shortTitle: "PDF 压缩",
    title: "PDF 压缩在线免费",
    description:
      "PDF 压缩在线免费工具，大幅减小 PDF 体积且保持清晰可读。无需注册，转换后文件自动删除。",
    accept: [".pdf"],
    badge: "📉",
    category: "pdf",
    intro:
      "PDF 文件太大发不出去？一键压缩 PDF 体积，兼顾清晰度，轻松满足邮件附件和平台上传的大小限制。",
    related: ["pdf-to-word", "pdf-to-jpg", "image-compress"],
  },
  // {
  //   path: '/pdf-to-html',
  //   key: 'pdf-to-html',
  //   shortTitle: 'PDF 转 HTML（AI）',
  //   title: 'PDF 转 HTML 在线免费 AI 精准识别',
  //   description:
  //     'PDF 转 HTML 在线工具，AI 视觉大模型精准识别文字、表格与排版，还原度高。登录即可免费使用，文件转换后自动删除。',
  //   accept: ['.pdf'],
  //   badge: '🤖',
  //   category: 'pdf',
  //   intro:
  //     'AI 视觉大模型逐页识别 PDF 内容，精准还原文字、表格、列表和排版，输出干净的 HTML 文件。适合文档数字化、内容搬运到网页等场景。',
  //   related: ['pdf-to-word', 'image-to-html', 'html-to-pdf'],
  //   requiresAuth: true,
  //   aiHint: 'AI 正在逐页识别，页数较多时可能需要 1-3 分钟，请耐心等待…',
  // },
  // {
  //   path: "/image-to-html",
  //   key: "image-to-html",
  //   shortTitle: "图片转 HTML（AI）",
  //   title: "图片转 HTML 在线免费 AI 精准识别",
  //   description:
  //     "图片转 HTML 在线工具，AI 视觉大模型精准识别图片中的文字、表格和排版，输出 HTML 网页。登录即可免费使用，图片识别后自动删除。",
  //   accept: [".jpg", ".jpeg", ".png", ".webp"],
  //   badge: "🔍",
  //   category: "image",
  //   intro:
  //     "AI 视觉大模型识别图片中的文字、表格、列表和排版，精准转成可编辑的 HTML 文件。适合文档照片、网页截图、海报转成网页等场景。",
  //   related: ["pdf-to-html", "html-to-png", "image-compress"],
  //   requiresAuth: true,
  //   aiHint: "AI 正在识别图片内容，可能需要 30-60 秒，请耐心等待…",
  // },
  {
    path: "/html-to-pdf",
    key: "html-to-pdf",
    shortTitle: "HTML 转 PDF",
    title: "HTML 转 PDF 在线免费",
    description:
      "HTML 转 PDF 在线免费工具，真实浏览器内核渲染，精准还原网页样式。AI 生成的 HTML 一键转 PDF。无需注册，文件转换后自动删除。",
    accept: [".html", ".htm"],
    badge: "🖨️",
    category: "html",
    intro:
      "用真实浏览器内核渲染 HTML 文件并输出为 A4 PDF，完整保留 CSS 样式、表格和配色。特别适合把 AI 生成的 HTML 文档转成便于打印和分享的 PDF。",
    related: ["html-to-png", "pdf-to-html", "word-to-pdf"],
  },
  {
    path: "/html-to-png",
    key: "html-to-png",
    shortTitle: "HTML 转图片",
    title: "HTML 转图片（PNG）在线免费",
    description:
      "HTML 转图片在线免费工具，浏览器内核渲染，样式 1:1 还原。页面含 id=\"page\" 元素时仅截取该区域。无需注册，文件自动删除。",
    accept: [".html", ".htm"],
    badge: "📸",
    category: "html",
    intro:
      "用真实浏览器内核渲染 HTML 并输出 PNG 图片，样式所见即所得。若页面中包含 id=\"page\" 的元素，则只把该元素区域转为图片（推荐用于 AI 生成的分页文档）；没有该元素时截取整个页面。",
    related: ["html-to-pdf", "image-to-html", "jpg-to-pdf"],
  },
];

export const toolByKey = new Map(tools.map((t) => [t.key, t]));
