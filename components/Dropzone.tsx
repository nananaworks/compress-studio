'use client';

import { useDropzone, type FileRejection } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';
import clsx from 'clsx';
import { ACCEPTED_TYPES } from '@/lib/types';
import { formatBytes } from '@/lib/format';

interface DropzoneProps {
  onAdd: (files: File[]) => void;
  onReject: (rejections: FileRejection[]) => void;
  maxFileSize: number;
  maxFiles: number;
  currentCount: number;
}

export function Dropzone({
  onAdd,
  onReject,
  maxFileSize,
  maxFiles,
  currentCount,
}: DropzoneProps) {
  const remaining = Math.max(0, maxFiles - currentCount);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPTED_TYPES,
    maxSize: maxFileSize,
    maxFiles: remaining > 0 ? remaining : 1,
    onDrop: (accepted, rejections) => {
      if (remaining === 0 && accepted.length > 0) {
        onReject(
          accepted.map((file) => ({
            file,
            errors: [{ code: 'too-many-files', message: '同時アップロード数の上限に達しました' }],
          }))
        );
        return;
      }
      const slice = accepted.slice(0, remaining);
      const overflow = accepted.slice(remaining);
      if (slice.length > 0) onAdd(slice);
      const allRejections: FileRejection[] = [
        ...rejections,
        ...overflow.map((file) => ({
          file,
          errors: [{ code: 'too-many-files', message: '同時アップロード数の上限に達しました' }],
        })),
      ];
      if (allRejections.length > 0) onReject(allRejections);
    },
    noClick: true,
    noKeyboard: true,
    disabled: remaining === 0,
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'rounded-2xl border-2 border-dashed bg-white p-8 text-center transition sm:p-10',
        isDragActive
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-blue-400',
        remaining === 0 && 'opacity-60'
      )}
    >
      <input {...getInputProps()} />
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
        <UploadCloud size={28} />
      </div>
      <p className="mt-4 text-base font-semibold text-gray-900">
        {remaining === 0
          ? '同時アップロード数の上限に達しました'
          : 'ここにファイルをドラッグ&ドロップ'}
      </p>
      <p className="mt-1 text-xs text-gray-500 sm:text-sm">
        {remaining === 0
          ? '既存のファイルを削除してから追加してください'
          : 'または下のボタンでファイルを選択（PDF / JPG / PNG / GIF）'}
      </p>
      <button
        type="button"
        onClick={open}
        disabled={remaining === 0}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:translate-y-px disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        ファイルを選択
      </button>
      <p className="mt-3 text-[11px] text-gray-400 sm:text-xs">
        1ファイル最大 {formatBytes(maxFileSize)} ・残り {remaining} ファイル追加可能
      </p>
    </div>
  );
}
