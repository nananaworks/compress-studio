import type { Plan } from '@/lib/plans';

interface Props {
  plan: Plan;
}

export function PlanBadge({ plan }: Props) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-700 ring-1 ring-inset ring-blue-100">
      <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
      {plan.badge}
    </span>
  );
}
