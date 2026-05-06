import type { QualityLevel } from '../types';
import type { ApiErrorBody } from '../errors';

/**
 * Send a single file to /api/compress and resolve to the compressed Blob.
 *
 * Server-side endpoint enforces plan limits, magic-byte validation, and
 * rate limiting — the client should still pre-validate but treat the server
 * as the source of truth.
 */
export async function compressViaApi(file: File, quality: QualityLevel): Promise<Blob> {
  const form = new FormData();
  form.append('file', file);
  form.append('quality', quality);

  const res = await fetch('/api/compress', {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    const message = body?.error?.message ?? `サーバーエラー（${res.status}）`;
    throw new Error(message);
  }

  return res.blob();
}
