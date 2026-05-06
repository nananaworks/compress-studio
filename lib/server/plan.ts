import 'server-only';
import type { NextRequest } from 'next/server';
import { getPlan, type Plan, DEFAULT_PLAN_ID } from '../plans';

/**
 * Resolve the active plan for a request.
 *
 * For now every anonymous caller gets FREE. The signature is intentionally
 * async + request-aware so we can extend it without touching call sites.
 *
 * TODO (SaaS hand-off):
 *  1. Read auth (NextAuth / Clerk / Supabase) → userId
 *  2. Look up active subscription in DB (Stripe customer mapping)
 *  3. Cache the plan on the request via headers/context for downstream use
 *  4. Return PLANS[subscription.plan]
 */
export async function resolvePlan(_req: NextRequest): Promise<Plan> {
  return getPlan(DEFAULT_PLAN_ID);
}
