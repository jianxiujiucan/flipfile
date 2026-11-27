import sharp from 'sharp';
import { HttpError } from '../../utils/httpError';
import type { Converter } from './types';

export function baseName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '');
  return base || 'converted';
}

type ImageFormat = 'jpeg' | 'png' | 'webp';

/** 图片格式互转（sharp 纯 npm 实现） */
function makeImageConverter(fromExts: string[], to: ImageFormat): Converter {
  const ext = to === 'jpeg' ? 'jpg' : to;
  return {
    acceptExts: fromExts,
    async convert({ buffer, originalName }) {
      let pipeline = sharp(buffer);
      // 转 JPEG 时把透明区域铺白底，避免变黑
      if (to === 'jpeg') pipeline = pipeline.flatten({ background: '#ffffff' });
      const out = await pipeline[to]({ quality: 90 }).toBuffer();
      return {
        buffer: out,
        filename: `${baseName(originalName)}.${ext}`,
        mime: `image/${to}`,
      };
    },
  };
}

export const jpgToPng = makeImageConverter(['.jpg', '.jpeg'], 'png');
export const pngToJpg = makeImageConverter(['.png'], 'jpeg');
export const pngToWebp = makeImageConverter(['.png'], 'webp');
export const webpToPng = makeImageConverter(['.webp'], 'png');

/** 图片压缩：保持原格式，按 quality 参数压缩 */
export const imageCompress: Converter = {
  acceptExts: ['.jpg', '.jpeg', '.png', '.webp'],
  async convert({ buffer, originalName, params }) {
    const quality = Math.min(95, Math.max(10, Number(params.quality) || 70));
    const pipeline = sharp(buffer);
    const meta = await pipeline.metadata();
    let out: Buffer;
    let ext: string;
    let mime: string;
    switch (meta.format) {
      case 'jpeg':
        out = await pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
        ext = 'jpg';
        mime = 'image/jpeg';
        break;
      case 'png':
        out = await pipeline.png({ quality, compressionLevel: 9, palette: true }).toBuffer();
        ext = 'png';
        mime = 'image/png';
        break;
      case 'webp':
        out = await pipeline.webp({ quality }).toBuffer();
        ext = 'webp';
        mime = 'image/webp';
        break;
      default:
        throw new HttpError(400, '无法识别的图片格式，请上传 JPG / PNG / WEBP');
    }
    return {
      buffer: out,
      filename: `${baseName(originalName)}-compressed.${ext}`,
      mime,
    };
  },
};
