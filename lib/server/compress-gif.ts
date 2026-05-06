import 'server-only';

/**
 * GIF passthrough.
 *
 * Animated GIF compression in pure JS is impractical. The right answer is to
 * shell out to gifsicle:
 *
 *   spawn(process.env.GIFSICLE_PATH ?? 'gifsicle', [
 *     '--lossy=80', '-O3', '--colors=128', input, '-o', output
 *   ])
 *
 * For now we pass the file through so the rest of the pipeline still works
 * end-to-end and users still see the file in their queue.
 */
export async function compressGifServer(buf: Uint8Array): Promise<Buffer> {
  return Buffer.from(buf);
}
