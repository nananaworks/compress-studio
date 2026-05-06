import 'server-only';
import { compressPdfServer } from './compress-pdf';
import { compressImageServer } from './compress-image';
import { compressGifServer } from './compress-gif';
import { ApiError } from '../errors';
import type { QualityLevel } from '../types';

export interface CompressedResult {
  data: Buffer;
  mime: string;
}

export async function compressOnServer(
  buf: Uint8Array,
  mime: string,
  quality: QualityLevel
): Promise<CompressedResult> {
  if (mime === 'application/pdf') {
    return { data: await compressPdfServer(buf, quality), mime };
  }
  if (mime === 'image/jpeg' || mime === 'image/png') {
    return compressImageServer(buf, mime, quality);
  }
  if (mime === 'image/gif') {
    return { data: await compressGifServer(buf), mime };
  }
  throw new ApiError(
    'UNSUPPORTED_TYPE',
    415,
    `${mime} は対応していません`
  );
}
