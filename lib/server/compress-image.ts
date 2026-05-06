import 'server-only';
import sharp from 'sharp';
import type { QualityLevel } from '../types';

/**
 * Server-side image compression backed by libvips (sharp).
 *
 * NOTE on deployment: sharp ships native binaries. On Vercel use the bundled
 * runtime; on Docker, install build tools or use the prebuilt sharp image.
 * Configured in next.config.js via `serverExternalPackages: ['sharp']`.
 */

interface ImageSettings {
  jpegQuality: number;
  pngEffort: number;
  maxDim: number;
}

const SETTINGS: Record<QualityLevel, ImageSettings> = {
  high: { jpegQuality: 85, pngEffort: 4, maxDim: 4096 },
  standard: { jpegQuality: 70, pngEffort: 6, maxDim: 2048 },
  extreme: { jpegQuality: 50, pngEffort: 9, maxDim: 1280 },
};

export async function compressImageServer(
  buf: Uint8Array,
  mime: 'image/jpeg' | 'image/png',
  quality: QualityLevel
): Promise<{ data: Buffer; mime: string }> {
  const s = SETTINGS[quality];

  // sharp() consumes Uint8Array directly. Disable failOn to be lenient with
  // mildly malformed (but harmless) files; we already validated the magic bytes.
  let pipeline = sharp(Buffer.from(buf), { failOn: 'none' }).rotate();

  const meta = await pipeline.metadata();
  if ((meta.width ?? 0) > s.maxDim || (meta.height ?? 0) > s.maxDim) {
    pipeline = pipeline.resize({
      width: s.maxDim,
      height: s.maxDim,
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  if (mime === 'image/jpeg') {
    const data = await pipeline
      .jpeg({ quality: s.jpegQuality, mozjpeg: true })
      .toBuffer();
    return { data, mime: 'image/jpeg' };
  }

  // PNG: re-encode with maximum lossless compression. For deeper savings on
  // photographic PNGs you'd convert to JPEG/WebP, but that changes the
  // extension which surprises users — keep PNG → PNG by default.
  const data = await pipeline
    .png({ compressionLevel: 9, effort: s.pngEffort })
    .toBuffer();
  return { data, mime: 'image/png' };
}
