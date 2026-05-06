export type PlanId = 'free' | 'pro' | 'enterprise';

export interface Plan {
  id: PlanId;
  name: string;
  badge: string;
  priceLabel: string;
  maxFileSizeBytes: number;
  maxFilesPerRequest: number;
  monthlyFileQuota: number | null;
  rateLimitPerMinute: number;
  features: string[];
  // Stripe-ready: priceId is read from env so secrets don't end up in the bundle.
  // Resolved server-side only.
  stripePriceIdEnv: string | null;
}

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: 'free',
    name: '無料プラン',
    badge: 'FREE',
    priceLabel: '¥0',
    maxFileSizeBytes: 10 * 1024 * 1024,
    maxFilesPerRequest: 5,
    monthlyFileQuota: 100,
    rateLimitPerMinute: 20,
    features: [
      '1ファイル最大 10MB',
      '同時 5 ファイルまで',
      '月 100 ファイルまで',
      'PDF / JPG / PNG / GIF 対応',
    ],
    stripePriceIdEnv: null,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    badge: 'PRO',
    priceLabel: '¥980/月',
    maxFileSizeBytes: 100 * 1024 * 1024,
    maxFilesPerRequest: 20,
    monthlyFileQuota: null,
    rateLimitPerMinute: 120,
    features: [
      '1ファイル最大 100MB',
      '同時 20 ファイルまで',
      '無制限利用',
      '高度な PDF 圧縮',
      '優先処理',
    ],
    stripePriceIdEnv: 'STRIPE_PRICE_ID_PRO',
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    badge: 'ENTERPRISE',
    priceLabel: 'お問い合わせ',
    maxFileSizeBytes: 500 * 1024 * 1024,
    maxFilesPerRequest: 100,
    monthlyFileQuota: null,
    rateLimitPerMinute: 600,
    features: [
      '1ファイル最大 500MB',
      '同時 100 ファイル',
      'SSO / SLA',
      '専任サポート',
      'API アクセス',
    ],
    stripePriceIdEnv: 'STRIPE_PRICE_ID_ENTERPRISE',
  },
};

export const DEFAULT_PLAN_ID: PlanId = 'free';

export function getPlan(id: PlanId | null | undefined): Plan {
  return PLANS[id ?? DEFAULT_PLAN_ID];
}
