import 'server-only';
import { writeFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

/**
 * Write a buffer to the OS temp directory and return a cleanup callback.
 *
 * Most pipelines (pdf-lib, sharp) accept buffers directly so this is unused
 * by default. Use it only when an external binary (e.g. Ghostscript / gifsicle)
 * needs an actual file path.
 *
 * The cleanup is best-effort and idempotent. ALWAYS call it from a finally{}
 * block so a failed compression cannot leak files. Production deployments
 * should additionally run a periodic sweep over `os.tmpdir()/compress-*` files
 * older than e.g. 1 hour as a safety net.
 */
export interface TempFileHandle {
  path: string;
  cleanup: () => Promise<void>;
}

export async function writeTempFile(buf: Uint8Array, ext: string): Promise<TempFileHandle> {
  const path = join(tmpdir(), `compress-${randomUUID()}${ext}`);
  await writeFile(path, buf);
  let cleaned = false;
  return {
    path,
    cleanup: async () => {
      if (cleaned) return;
      cleaned = true;
      try {
        await unlink(path);
      } catch {
        // best-effort; file may already be gone
      }
    },
  };
}

export async function withTempFile<T>(
  buf: Uint8Array,
  ext: string,
  fn: (path: string) => Promise<T>
): Promise<T> {
  const handle = await writeTempFile(buf, ext);
  try {
    return await fn(handle.path);
  } finally {
    await handle.cleanup();
  }
}
