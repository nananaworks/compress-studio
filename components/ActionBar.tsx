'use client';

import { Download, Zap, Loader2 } from 'lucide-react';

interface Props {
  hasFiles: boolean;
  hasCompressed: boolean;
  isCompressing: boolean;
  onCompressAll: () => void;
  onDownloadAll: () => void;
}

export function ActionBar({
  hasFiles,
  hasCompressed,
  isCompressing,
  onCompressAll,
  onDownloadAll,
}: Props) {
  if (!hasFiles) return null;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
      <button
        onClick={onCompressAll}
        disabled={isCompressing || !hasFiles}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {isCompressing ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Zap size={16} />
        )}
        {isCompressing ? '圧縮中...' : 'すべて圧縮'}
      </button>
      <button
        onClick={onDownloadAll}
        disabled={!hasCompressed}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Download size={16} />
        すべてダウンロード
      </button>
    </div>
  );
}
