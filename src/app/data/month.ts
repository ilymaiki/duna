import type { Limit } from './models';

export function monthKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
}

export function limitFor(limits: Limit[], categoryId: string, month: string): number | null {
  let best: Limit | null = null;
  for (const limit of limits) {
    if (limit.categoryId !== categoryId || limit.month > month) continue;
    if (best === null || limit.month > best.month) best = limit;
  }
  return best === null ? null : best.amountCents;
}
