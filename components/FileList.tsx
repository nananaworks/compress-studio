'use client';

import type { CompressFile } from '@/lib/types';
import { FileItem } from './FileItem';

interface Props {
  files: CompressFile[];
  onRemove: (id: string) => void;
  onDownload: (file: CompressFile) => void;
  onClear: () => void;
}

export function FileList({ files, onRemove, onDownload, onClear }: Props) {
  if (files.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold text-gray-900">
          ファイル一覧（{files.length}）
        </h3>
        <button
          onClick={onClear}
          className="text-xs font-medium text-gray-500 transition hover:text-red-600"
        >
          すべてクリア
        </button>
      </div>
      <div className="space-y-2">
        {files.map((f) => (
          <FileItem key={f.id} file={f} onRemove={onRemove} onDownload={onDownload} />
        ))}
      </div>
    </section>
  );
}
