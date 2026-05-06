'use client';

import { AlertCircle, X } from 'lucide-react';

interface Props {
  messages: string[];
  onClose: () => void;
}

export function ErrorBanner({ messages, onClose }: Props) {
  if (messages.length === 0) return null;
  return (
    <div className="rounded-xl bg-red-50 p-4 ring-1 ring-red-100">
      <div className="flex gap-3">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-red-700">アップロードできなかったファイル</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs text-red-700 sm:text-sm">
            {messages.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 rounded p-1 text-red-500 transition hover:bg-red-100"
          aria-label="閉じる"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
