export interface ConverterInput {
  buffer: Buffer;
  originalName: string;
  /** 额外参数，如图片压缩的 quality */
  params: Record<string, string>;
}

export interface ConverterOutput {
  buffer: Buffer;
  /** 下载时呈现给用户的文件名 */
  filename: string;
  mime: string;
}

export interface Converter {
  /** 允许的输入文件扩展名（小写，含点），如 ['.jpg', '.jpeg'] */
  acceptExts: string[];
  /** true 时仅登录用户可用（如 AI 类高成本功能） */
  requiresAuth?: boolean;
  convert(input: ConverterInput): Promise<ConverterOutput>;
}
