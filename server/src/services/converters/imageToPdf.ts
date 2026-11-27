import { PDFDocument } from 'pdf-lib';
import path from 'path';
import sharp from 'sharp';
import { HttpError } from '../../utils/httpError';
import { baseName } from './image';
import type { Converter } from './types';

/** 图片转 PDF（pdf-lib 纯 npm 实现；WEBP 先用 sharp 转 PNG 再嵌入） */
export const imageToPdf: Converter = {
  acceptExts: ['.jpg', '.jpeg', '.png', '.webp'],
  async convert({ buffer, originalName }) {
    const ext = path.extname(originalName).toLowerCase();
    const pdf = await PDFDocument.create();

    // pdf-lib 的 JpegEmbedder/PngEmbedder 直接读 imageData.buffer 的 0 偏移，
    // 而小文件的 Node Buffer 是共享内存池的切片（byteOffset ≠ 0），会读错位置，
    // 这里先拷贝一份独立的 Uint8Array 再嵌入。
    const data = new Uint8Array(buffer);

    let image;
    if (ext === '.jpg' || ext === '.jpeg') {
      image = await pdf.embedJpg(data);
    } else if (ext === '.png') {
      image = await pdf.embedPng(data);
    } else if (ext === '.webp') {
      image = await pdf.embedPng(new Uint8Array(await sharp(buffer).png().toBuffer()));
    } else {
      throw new HttpError(400, '仅支持 JPG / PNG / WEBP 图片转 PDF');
    }

    const page = pdf.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });

    const bytes = await pdf.save();
    return {
      buffer: Buffer.from(bytes),
      filename: `${baseName(originalName)}.pdf`,
      mime: 'application/pdf',
    };
  },
};
