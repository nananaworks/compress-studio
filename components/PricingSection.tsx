'use client';

import { Check } from 'lucide-react';
import clsx from 'clsx';
import { PLANS } from '@/lib/plans';

const ORDER: Array<keyof typeof PLANS> = ['free', 'pro', 'enterprise'];

export function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          シンプルな料金プラン
        </h2>
        <p className="mt-3 text-sm text-gray-600 sm:text-base">
          まずは無料プランから。必要に応じて有料プランへアップグレードできます。
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {ORDER.map((id) => {
          const plan = PLANS[id];
          const highlighted = id === 'pro';
          return (
            <div
              key={plan.id}
              className={clsx(
                'flex flex-col rounded-2xl bg-white p-6 ring-1 transition',
                highlighted
                  ? 'ring-2 ring-blue-500 shadow-lg'
                  : 'ring-gray-100 shadow-sm hover:shadow-md'
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-gray-900">{plan.name}</h3>
                {highlighted && (
                  <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    人気
                  </span>
                )}
              </div>
              <div className="mt-4 text-3xl font-bold text-gray-900">{plan.priceLabel}</div>
              <p className="mt-1 text-xs text-gray-500">{plan.badge}</p>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check size={16} className="mt-0.5 shrink-0 text-blue-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled
                title="準備中"
                className={clsx(
                  'mt-6 inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold opacity-60',
                  highlighted
                    ? 'bg-blue-600 text-white'
                    : 'border border-gray-200 bg-white text-gray-700'
                )}
              >
                {id === 'free' ? '現在のプラン' : 'アップグレード（準備中）'}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-center text-[11px] text-gray-400">
        ※ 価格は仮表示です。Stripe 連携後に正式な決済導線を有効化します。
      </p>
    </section>
  );
}
