'use client';

import { Sparkles, ArrowRight } from 'lucide-react';
import type { Plan } from '@/lib/plans';
import { formatBytes } from '@/lib/format';

interface Props {
  plan: Plan;
  onUpgrade?: () => void;
}

export function FreeLimitBanner({ plan, onUpgrade }: Props) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Sparkles size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900">
              {plan.name}でご利用中
            </p>
            <p className="mt-0.5 text-xs text-gray-600 sm:text-sm">
              最大 {formatBytes(plan.maxFileSizeBytes)} / ファイル・同時 {plan.maxFilesPerRequest} ファイルまで無料で圧縮できます。
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onUpgrade}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 sm:self-auto"
        >
          Pro にアップグレード
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
