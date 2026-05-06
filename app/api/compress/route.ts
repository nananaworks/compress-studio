import { NextResponse, type NextRequest } from 'next/server';
import { ApiError, type ApiErrorBody } from '@/lib/errors';
import { resolvePlan } from '@/lib/server/plan';
import { sniffMimeType, isSupported } from '@/lib/server/validate';
import { consume, getClientKey } from '@/lib/server/rate-limit';
import { compressOnServer } from '@/lib/server/dispatch';
import type { QualityLevel } from '@/lib/types';

// Need Node APIs (sharp native module, child_process for Ghostscript, fs).
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_QUALITY: ReadonlySet<QualityLevel> = new Set(['high', 'standard', 'extreme']);

function errorResponse(err: ApiError) {
  const body: ApiErrorBody = {
    error: { code: err.code, message: err.message, detail: err.detail },
  };
  return NextResponse.json(body, { status: err.status });
}

export async function POST(req: NextRequest) {
  try {
    const plan = await resolvePlan(req);

    // 1. Rate limit (per-IP for anonymous; replace with user-keyed once auth lands)
    const key = getClientKey(req);
    const rl = consume(key, plan.rateLimitPerMinute);
    if (!rl.allowed) {
      throw new ApiError(
        'RATE_LIMITED',
        429,
        'リクエスト回数が上限に達しました。しばらくしてからお試しください。',
        { retryAfterMs: rl.resetAt - Date.now() }
      );
    }

    // 2. Cheap content-length pre-check before reading the body into memory
    const contentLength = Number(req.headers.get('content-length') ?? 0);
    if (contentLength > plan.maxFileSizeBytes * 1.1) {
      throw new ApiError(
        'FILE_TOO_LARGE',
        413,
        `ファイルサイズが${plan.name}の上限（${Math.round(
          plan.maxFileSizeBytes / 1024 / 1024
        )}MB）を超えています`,
        { maxBytes: plan.maxFileSizeBytes, planId: plan.id }
      );
    }

    // 3. Parse multipart form
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      throw new ApiError('INVALID_REQUEST', 400, 'リクエスト形式が不正です');
    }

    const file = form.get('file');
    const quality = String(form.get('quality') ?? 'standard') as QualityLevel;

    if (!(file instanceof File)) {
      throw new ApiError('INVALID_REQUEST', 400, 'ファイルが添付されていません');
    }
    if (!VALID_QUALITY.has(quality)) {
      throw new ApiError('INVALID_REQUEST', 400, '不正な品質設定です');
    }
    if (file.size > plan.maxFileSizeBytes) {
      throw new ApiError(
        'FILE_TOO_LARGE',
        413,
        `ファイルサイズが${plan.name}の上限（${Math.round(
          plan.maxFileSizeBytes / 1024 / 1024
        )}MB）を超えています`,
        { maxBytes: plan.maxFileSizeBytes, planId: plan.id }
      );
    }

    const buf = new Uint8Array(await file.arrayBuffer());

    // 4. Magic-byte type check — never trust client-supplied MIME
    const sniffed = sniffMimeType(buf);
    if (!sniffed || !isSupported(sniffed)) {
      throw new ApiError(
        'UNSUPPORTED_TYPE',
        415,
        '対応していないファイル形式です（PDF / JPG / PNG / GIF のみ）'
      );
    }

    // 5. Compress (in-memory; no disk writes unless Ghostscript path is taken,
    //    which cleans up its own temp files in finally{})
    const { data, mime } = await compressOnServer(buf, sniffed, quality);

    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Content-Length': data.byteLength.toString(),
        'Content-Disposition': 'attachment',
        'X-Original-Size': buf.byteLength.toString(),
        'X-Compressed-Size': data.byteLength.toString(),
        'X-Plan': plan.id,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    if (err instanceof ApiError) return errorResponse(err);
    // Don't leak internal details to clients. Log for ops.
    console.error('[/api/compress] unexpected error', err);
    return errorResponse(
      new ApiError('PROCESSING_FAILED', 500, '圧縮処理中にエラーが発生しました')
    );
  }
}

// Reject other methods explicitly so curl users get a useful error
export function GET() {
  return NextResponse.json(
    { error: { code: 'INVALID_REQUEST', message: 'Use POST' } } satisfies ApiErrorBody,
    { status: 405, headers: { Allow: 'POST' } }
  );
}
