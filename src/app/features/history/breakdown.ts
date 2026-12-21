import type { AppData, Category } from '../../data/models';
import { limitFor } from '../../data/values/month';
import { limitPercent, limitStatus, type LimitStatus } from '../home/month-summary';
import type { PeriodDates } from './period-nav';

export interface BreakdownItem {
  category: Category;
  totalCents: number;
  percent: number;
  limitCents: number | null;
  limitPercent: number | null;
  status: LimitStatus | null;
}

export function periodBreakdown(
  data: AppData,
  dates: PeriodDates,
  month: string | null = null,
): BreakdownItem[] {
  const totals = new Map<string, number>();
  for (const expense of data.expenses) {
    if (expense.date >= dates.start && expense.date <= dates.end) {
      totals.set(expense.categoryId, (totals.get(expense.categoryId) ?? 0) + expense.amountCents);
    }
  }
  const periodCents = Array.from(totals.values()).reduce((sum, cents) => sum + cents, 0);

  const items: BreakdownItem[] = [];
  for (const category of data.categories) {
    const totalCents = totals.get(category.id);
    if (totalCents === undefined || totalCents <= 0) {
      continue;
    }
    const limitCents = month === null ? null : limitFor(data.limits, category.id, month);
    items.push({
      category,
      totalCents,
      percent: Math.round((totalCents * 100) / periodCents),
      limitCents,
      limitPercent: limitCents === null ? null : limitPercent(totalCents, limitCents),
      status: limitCents === null ? null : limitStatus(totalCents, limitCents),
    });
  }
  return items.sort((a, b) => b.totalCents - a.totalCents);
}
