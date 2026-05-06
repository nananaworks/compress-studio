'use client';

import { useEffect, useMemo, useState } from 'react';

interface Props {
  originalFile: File;
  compressedBlob: Blob;
}

/**
 * Horizontal slider that reveals the original behind the compressed image.
 * Pure CSS clip-path; no canvas. Works only for raster image files.
 */
export function BeforeAfter({ originalFile, compressedBlob }: Props) {
  const [pos, setPos] = useState(50);

  const originalUrl = useMemo(() => URL.createObjectURL(originalFile), [originalFile]);
  const compressedUrl = useMemo(() => URL.createObjectURL(compressedBlob), [compressedBlob]);

  useEffect(() => {
    return () => {
      URL.revokeObjectURL(originalUrl);
      URL.revokeObjectURL(compressedUrl);
    };
  }, [originalUrl, compressedUrl]);

  return (
    <div className="relative overflow-hidden rounded-lg bg-gray-900 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={originalUrl} alt="圧縮前" className="block w-full" draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={compressedUrl}
        alt="圧縮後"
        draggable={false}
        className="absolute inset-0 block h-full w-full"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />

      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.4)]"
        style={{ left: `${pos}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[10px] font-semibold text-gray-700 shadow">
          ⇆
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="比較位置"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />

      <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
        圧縮前
      </span>
      <span className="pointer-events-none absolute right-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">
        圧縮後
      </span>
    </div>
  );
}
