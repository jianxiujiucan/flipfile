import { HttpError } from '../../utils/httpError';
import { htmlToPdf, htmlToPng } from './htmlRender';
import { imageCompress, jpgToPng, pngToJpg, pngToWebp, webpToPng } from './image';
import { imageToHtml } from './imageToHtml';
import { imageToPdf } from './imageToPdf';
import { pdfToWord, wordToPdf } from './office';
import { pdfCompress } from './pdfCompress';
import { pdfToHtml } from './pdfToHtml';
import { pdfToJpg } from './pdfToImage';
import type { Converter } from './types';

/** 工具 key → 转换器 注册表（key 与前端路由/后端 API 参数一致） */
const converters: Record<string, Converter> = {
  'pdf-to-word': pdfToWord,
  'word-to-pdf': wordToPdf,
  'pdf-to-jpg': pdfToJpg,
  'jpg-to-pdf': imageToPdf,
  'jpg-to-png': jpgToPng,
  'png-to-jpg': pngToJpg,
  'png-to-webp': pngToWebp,
  'webp-to-png': webpToPng,
  'image-compress': imageCompress,
  'pdf-compress': pdfCompress,
  'pdf-to-html': pdfToHtml,
  'image-to-html': imageToHtml,
  'html-to-pdf': htmlToPdf,
  'html-to-png': htmlToPng,
};

export function getConverter(tool: string): Converter {
  const converter = converters[tool];
  if (!converter) throw new HttpError(404, '未知的转换工具');
  return converter;
}
