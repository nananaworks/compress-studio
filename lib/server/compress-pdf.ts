import 'server-only';
import { PDFDocument } from 'pdf-lib';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { writeTempFile } from './temp-file';
import type { QualityLevel } from '../types';

/**
 * Server-side PDF compression with two tiers:
 *
 *  1. Ghostscript (best). Activated when `GHOSTSCRIPT_PATH` env is set.
 *     Re-encodes embedded images and downsamples — gives 30-80% reduction.
 *
 *  2. pdf-lib fallback. Strips metadata + enables object streams. Modest
 *     savings (5-20%) but works in any Node environment with no extra binary.
 *
 * For real SaaS deployment, ship the container with Ghostscript installed
 * and set GHOSTSCRIPT_PATH. On Vercel use a custom Dockerfile / runtime;
 * Ghostscript is not in the default Lambda image.
 */
export async function compressPdfServer(
  buf: Uint8Array,
  quality: QualityLevel
): Promise<Buffer> {
  if (process.env.GHOSTSCRIPT_PATH) {
    try {
      return await compressWithGhostscript(buf, quality);
    } catch (err) {
      // Fall back instead of failing the request entirely.
      console.error('[pdf] ghostscript failed, falling back to pdf-lib:', err);
    }
  }
  return compressWithPdfLib(buf);
}

async function compressWithPdfLib(buf: Uint8Array): Promise<Buffer> {
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });

  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('');
  doc.setCreator('');

  const out = await doc.save({ useObjectStreams: true });
  return Buffer.from(out);
}

const GS_QUALITY: Record<QualityLevel, string> = {
  // Ghostscript -dPDFSETTINGS presets
  high: '/printer', // 300 dpi
  standard: '/ebook', // 150 dpi
  extreme: '/screen', // 72 dpi
};

async function compressWithGhostscript(
  buf: Uint8Array,
  quality: QualityLevel
): Promise<Buffer> {
  const input = await writeTempFile(buf, '.pdf');
  const output = await writeTempFile(new Uint8Array(0), '.pdf');

  try {
    await runGhostscript([
      '-sDEVICE=pdfwrite',
      '-dCompatibilityLevel=1.4',
      `-dPDFSETTINGS=${GS_QUALITY[quality]}`,
      '-dNOPAUSE',
      '-dQUIET',
      '-dBATCH',
      `-sOutputFile=${output.path}`,
      input.path,
    ]);
    return await readFile(output.path);
  } finally {
    await Promise.all([input.cleanup(), output.cleanup()]);
  }
}

function runGhostscript(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const bin = process.env.GHOSTSCRIPT_PATH ?? 'gs';
    const proc = spawn(bin, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d: Buffer) => {
      stderr += d.toString();
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ghostscript exited ${code}: ${stderr.slice(0, 500)}`));
    });
  });
}

/* TODO (image-level compression without Ghostscript):
 *   1. Walk pdfDoc.context.indirectObjects for Image XObjects
 *      (Subtype = /Image, Filter contains /DCTDecode | /FlateDecode)
 *   2. Decode → re-encode with sharp at lower quality / smaller dimensions
 *   3. Replace the original stream in place, save the document
 *
 *   ~200 LOC and edge cases (color spaces, masks, CCITTFax) are tricky.
 *   Recommended only when Ghostscript cannot be deployed.
 */
