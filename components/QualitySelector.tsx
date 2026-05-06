'use client';

import clsx from 'clsx';
import type { QualityLevel } from '@/lib/types';

interface QualitySelectorProps {
  value: QualityLevel;
  onChange: (q: QualityLevel) => void;
  disabled?: boolean;
}

const OPTIONS: ReadonlyArray<{ id: QualityLevel; label: string; desc: string }> = [
  { id: 'high', label: '高品質', desc: '画質を保ちつつ軽量化' },
  { id: 'standard', label: '標準', desc: 'バランス重視（推奨）' },
  { id: 'extreme', label: '高圧縮', desc: 'サイズを最大限削減' },
];

export function QualitySelector({ value, onChange, disabled }: QualitySelectorProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">圧縮設定</h3>
          <p className="mt-0.5 text-xs text-gray-500">画質と圧縮率のバランスを選べます。</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {OPTIONS.map((opt) => {
          const selected = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              disabled={disabled}
              className={clsx(
                'rounded-xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-blue-200',
                selected
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
                  : 'border-gray-200 hover:border-gray-300',
                disabled && 'cursor-not-allowed opacity-60'
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900">{opt.label}</span>
                <span
                  className={clsx(
                    'h-3 w-3 rounded-full border',
                    selected ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'
                  )}
                />
              </div>
              <div className="mt-1.5 text-xs text-gray-500">{opt.desc}</div>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-gray-400">
        ※ PDF はメタデータ削除と再保存により軽量化されます。画像は品質と最大サイズを調整します。
      </p>
    </div>
  );
}
