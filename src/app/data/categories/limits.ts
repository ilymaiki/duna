import type { Limit } from '../models';

export type LimitStatus = 'success' | 'warning' | 'danger';

export function limitFor(limits: Limit[], categoryId: string, month: string): number | null {
  let best: Limit | null = null;
  for (const limit of limits) {
    if (limit.categoryId !== categoryId || limit.month > month) continue;
    if (best === null || limit.month > best.month) best = limit;
  }
  return best === null ? null : best.amountCents;
}

export function setLimitForMonth(
  limits: Limit[],
  categoryId: string,
  month: string,
  amountCents: number | null,
): Limit[] {
  if (limitFor(limits, categoryId, month) === amountCents) return limits;
  const entry: Limit = { categoryId, month, amountCents };
  const index = limits.findIndex((l) => l.categoryId === categoryId && l.month === month);
  if (index === -1) return [...limits, entry];
  return limits.map((l, i) => (i === index ? entry : l));
}

export function limitStatus(spentCents: number, limitCents: number): LimitStatus {
  const spent = spentCents * 100;
  if (spent > limitCents * 100) return 'danger';
  if (spent >= limitCents * 80) return spentCents === 0 ? 'success' : 'warning';
  return 'success';
}

export function limitPercent(spentCents: number, limitCents: number): number {
  if (limitCents <= 0) return 0;
  return Math.floor((spentCents * 100) / limitCents);
}
