import { config } from '../../config';
import { HttpError } from '../../utils/httpError';

/** 视觉识别 Prompt：精准转录为语义化 HTML 片段 */
function buildPrompt(subject: string): string {
  return `你是一个文档数字化专家。请仔细观察这${subject}，把上面的所有内容精准转录为 HTML 片段。

要求：
1. 文字内容逐字转录，不得遗漏、改写或总结
2. 保留文档结构：标题用 h1-h6，段落用 p，列表用 ul/ol，表格用 table（含表头 th），合并单元格用 colspan/rowspan
3. 用内联 style 尽量还原视觉排版：字号、加粗、斜体、颜色、对齐方式、缩进、间距
4. 内容中的图片/图表位置输出占位：<figure><div style="border:1px dashed #999;padding:40px;text-align:center;color:#888">[图片：简短描述]</div></figure>
5. 只输出 HTML 片段本身（不要 <html>/<head>/<body> 标签），不要输出任何解释说明文字，不要用 markdown 代码围栏包裹`;
}

/** 模型返回内容可能带 ```html 围栏，防御性剥离 */
function stripCodeFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:html)?\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();
}

interface VisionResponse {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
}

export function assertVisionConfigured(): void {
  if (!config.vision.apiKey) {
    throw new HttpError(503, 'AI 转换功能暂未开放（管理员尚未配置大模型 API Key）');
  }
}

/**
 * 调用 Kimi（Moonshot AI，OpenAI 兼容协议）视觉接口识别一张图片，返回 HTML 片段。
 * @param label 出错提示里的序号，如「第 2 页」/「图片」
 * @param subject Prompt 中对输入的描述，如「张 PDF 页面的渲染图」/「张图片」
 */
export async function recognizeImage(
  imageBuffer: Buffer,
  label: string,
  subject: string,
): Promise<string> {
  const { baseUrl, model, apiKey } = config.vision;
  // 注意：部分模型对 temperature 有限制（如 kimi-for-coding 只允许 1），
  // 因此不传 temperature，由各模型用默认值
  const body: Record<string, unknown> = {
    model,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: buildPrompt(subject) },
          {
            type: 'image_url',
            image_url: { url: `data:image/png;base64,${imageBuffer.toString('base64')}` },
          },
        ],
      },
    ],
  };
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(180_000), // 单次最多等 3 分钟
    });
  } catch {
    throw new HttpError(502, `${label} AI 识别请求失败或超时，请稍后再试`);
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as VisionResponse;
    const detail = body.error?.message ?? '';
    if (res.status === 401) {
      throw new HttpError(502, 'AI 服务认证失败，请联系管理员检查 API Key 配置');
    }
    if (res.status === 429) {
      throw new HttpError(502, 'AI 服务繁忙或额度不足，请稍后再试');
    }
    throw new HttpError(502, `AI 识别失败（HTTP ${res.status}）${detail ? `：${detail}` : ''}`);
  }

  const data = (await res.json()) as VisionResponse;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new HttpError(502, `${label} AI 未返回有效内容，请重试`);
  return stripCodeFences(content);
}

/** 合并各 HTML 片段为完整文档（每片段包一层 .page） */
export function buildHtmlDocument(fragments: string[], title: string): string {
  const pages = fragments
    .map((f) => `<section class="page">\n${f}\n</section>`)
    .join('\n');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title} - FlipFile AI 转换</title>
<style>
  body { font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif; margin: 0; background: #f0f2f5; color: #222; }
  .page { max-width: 900px; margin: 24px auto; background: #fff; padding: 48px 56px; box-shadow: 0 2px 8px rgba(0,0,0,.1); box-sizing: border-box; }
  .page + .page { border-top: 2px dashed #ccc; }
  table { border-collapse: collapse; width: 100%; }
  td, th { border: 1px solid #999; padding: 6px 10px; }
  figure { margin: 16px 0; }
  img { max-width: 100%; }
  .flipfile-meta { text-align: center; color: #aaa; font-size: 12px; padding: 8px 0 24px; }
</style>
</head>
<body>
${pages}
<div class="flipfile-meta">由 FlipFile AI 视觉识别生成 · 共 ${fragments.length} 段</div>
</body>
</html>
`;
}
