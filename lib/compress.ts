import imageCompression from 'browser-image-compression';
import { PDFDocument } from 'pdf-lib';
import type { QualityLevel } from './types';
import { compressViaApi } from './client/api';

interface ImageSettings {
  maxSizeMB: number;
  initialQuality: number;
  maxWidthOrHeight: number;
}

const IMAGE_SETTINGS: Record<QualityLevel, ImageSettings> = {
  high: { maxSizeMB: 5, initialQuality: 0.9, maxWidthOrHeight: 4096 },
  standard: { maxSizeMB: 1, initialQuality: 0.7, maxWidthOrHeight: 2048 },
  extreme: { maxSizeMB: 0.5, initialQuality: 0.5, maxWidthOrHeight: 1280 },
};

export async function compressImage(file: File, quality: QualityLevel): Promise<Blob> {
  const settings = IMAGE_SETTINGS[quality];
  return await imageCompression(file, {
    maxSizeMB: settings.maxSizeMB,
    initialQuality: settings.initialQuality,
    maxWidthOrHeight: settings.maxWidthOrHeight,
    useWebWorker: true,
  });
}

export async function compressPdf(file: File, _quality: QualityLevel): Promise<Blob> {
  // pdf-lib re-saves the document with object streams enabled and strips metadata.
  // This gives a modest size reduction without re-encoding embedded images.
  // TODO: For deeper PDF compression (image downsampling / re-encoding), use a server
  // side approach such as Ghostscript via an API route. The browser cannot easily
  // re-encode PDF page images in-place.
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

  pdfDoc.setTitle('');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('');
  pdfDoc.setKeywords([]);
  pdfDoc.setProducer('');
  pdfDoc.setCreator('');

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([bytes], { type: 'application/pdf' });
}

export async function compressGif(file: File, _quality: QualityLevel): Promise<Blob> {
  // TODO: Animated GIF compression in the browser is non-trivial. To preserve animation
  // we would need a wasm port of gifsicle (e.g. gifsicle-wasm-browser). For the MVP we
  // pass the original file through so the user still gets size info and a download.
  return file;
}

/**
 * Routing strategy:
 *
 *   - Images (JPG/PNG): client-side via browser-image-compression.
 *     Faster, no upload, files never leave the browser. Privacy win.
 *   - PDF: server-side via /api/compress. Server can run pdf-lib (default) or
 *     Ghostscript (when configured) which gives much better reduction.
 *   - GIF: server-side passthrough — keeps a single code path for the
 *     "non-image" types and lets us swap in gifsicle later without UI changes.
 *
 * compressPdf() / compressGif() above are kept as fallbacks for offline use.
 */
export async function compressFile(file: File, quality: QualityLevel): Promise<Blob> {
  const type = file.type;
  if (type === 'application/pdf') return compressViaApi(file, quality);
  if (type === 'image/gif') return compressViaApi(file, quality);
  if (type === 'image/jpeg' || type === 'image/png') return compressImage(file, quality);
  throw new Error('対応していないファイル形式です');
}
