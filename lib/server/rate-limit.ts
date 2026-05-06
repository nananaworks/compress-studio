import 'server-only';

/**
 * In-memory token-bucket-ish rate limiter.
 *
 * NOTE: Single-instance only. On Vercel autoscale / multi-region this will
 * leak limits between instances. For production, swap the storage with
 * Upstash Ratelimit or Redis INCR + EXPIRE.
 *
 * The consume() signature is stable so call sites do not change when we swap.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface ConsumeResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function consume(key: string, limit: number, windowMs = 60_000): ConsumeResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, resetAt: bucket.resetAt };
}

if (typeof setInterval !== 'undefined') {
  const handle = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets.entries()) {
      if (bucket.resetAt < now) buckets.delete(key);
    }
  }, 5 * 60 * 1000);
  // Don't keep the process alive in dev/serverless cold paths.
  if (typeof handle.unref === 'function') handle.unref();
}

export function getClientKey(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real;
  return 'unknown';
}
