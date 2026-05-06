import { Sparkles } from 'lucide-react';
import type { Plan } from '@/lib/plans';
import { PlanBadge } from './PlanBadge';

interface Props {
  plan: Plan;
}

export function Header({ plan }: Props) {
  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Sparkles size={18} />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900 sm:text-lg">Compress Studio</h1>
            <p className="text-[11px] text-gray-500 sm:text-xs">PDF・画像ファイルをかんたん圧縮</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="#pricing"
            className="hidden text-xs font-medium text-gray-500 transition hover:text-gray-900 sm:inline"
          >
            料金プラン
          </a>
          <PlanBadge plan={plan} />
        </div>
      </div>
    </header>
  );
}
