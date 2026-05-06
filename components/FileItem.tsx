'use client';

import { useState } from 'react';
import {
  Download,
  Trash2,
  FileText,
  Image as ImageIcon,
  FileImage,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowDownUp,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import clsx from 'clsx';
import { formatBytes, getFileExtension, compressionRatio } from '@/lib/format';
import type { CompressFile } from '@/lib/types';
import { BeforeAfter } from './BeforeAfter';

interface Props {
  file: CompressFile;
  onRemove: (id: string) => void;
  onDownload: (file: CompressFile) => void;
}

function FileTypeIcon({ type }: { type: string }) {
  if (type === 'application/pdf') return <FileText size={20} />;
  if (type === 'image/gif') return <FileImage size={20} />;
  return <ImageIcon size={20} />;
}

function isComparableImage(type: string) {
  return type === 'image/jpeg' || type === 'image/png';
}

export function FileItem({ file, onRemove, onDownload }: Props) {
  const [showCompare, setShowCompare] = useState(false);

  const ratio =
    file.compressedSize !== undefined
      ? compressionRatio(file.originalSize, file.compressedSize)
      : null;

  const canCompare =
    file.status === 'done' &&
    isComparableImage(file.type) &&
    file.compressedBlob !== undefined;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <FileTypeIcon type={file.type} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-gray-900">{file.name}</div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              <span className="rounded bg-gray-100 px-1.5 py-0.5 font-medium text-gray-600">
                {getFileExtension(file.name) || '不明'}
              </span>
              <span>元: {formatBytes(file.originalSize)}</span>
              {file.compressedSize !== undefined && (
                <>
                  <ArrowDownUp size={11} aria-hidden className="text-gray-400" />
                  <span>圧縮後: {formatBytes(file.compressedSize)}</span>
                  {ratio !== null && (
                    <span
                      className={clsx(
                        'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        ratio > 0
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      )}
                    >
                      {ratio > 0 ? `-${ratio}%` : '変化なし'}
                    </span>
                  )}
                </>
              )}
            </div>
            {file.status === 'error' && (
              <div className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                <AlertCircle size={12} />
                {file.errorMessage ?? 'エラーが発生しました'}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:shrink-0">
          {file.status === 'pending' && (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-medium text-gray-600">
              待機中
            </span>
          )}
          {file.status === 'compressing' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
              <Loader2 size={12} className="animate-spin" />
              圧縮中...
            </span>
          )}
          {file.status === 'done' && (
            <>
              <span className="hidden items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-medium text-green-700 sm:inline-flex">
                <CheckCircle2 size={12} />
                完了
              </span>
              {canCompare && (
                <button
                  onClick={() => setShowCompare((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                  aria-expanded={showCompare}
                >
                  {showCompare ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  比較
                </button>
              )}
              <button
                onClick={() => onDownload(file)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                <Download size={14} />
                ダウンロード
              </button>
            </>
          )}
          <button
            onClick={() => onRemove(file.id)}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-red-600"
            aria-label="削除"
            title="削除"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {showCompare && canCompare && file.compressedBlob && (
        <div className="border-t border-gray-100 bg-gray-50 p-4">
          <BeforeAfter originalFile={file.file} compressedBlob={file.compressedBlob} />
          <p className="mt-2 text-center text-[11px] text-gray-500">
            スライダーをドラッグして圧縮前後を比較
          </p>
        </div>
      )}
    </div>
  );
}
