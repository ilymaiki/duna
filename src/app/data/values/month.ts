import type { Limit } from '../models';
import { shiftMonth } from './date';

function keyOf(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

// The month a date belongs to. With a start day of 25, 24 Jan is still December's month and 25 Jan is
// January's: the month is named after the day it starts on.
export function monthKey(date: Date, startDay = 1): string {
  if (date.getDate() >= startDay) {
    return keyOf(date.getFullYear(), date.getMonth() + 1);
  }
  const [year, month] = shiftMonth(date.getFullYear(), date.getMonth() + 1, -1);
  return keyOf(year, month);
}

function startOf(year: number, month: number, startDay: number): string {
  return `${keyOf(year, month)}-${String(startDay).padStart(2, '0')}`;
}

// Whether an ISO date (`AAAA-MM-DD`) falls in the month `AAAA-MM`: from its start day, up to the day before the next one.
export function isInMonth(isoDate: string, month: string, startDay = 1): boolean {
  const [year, number] = month.split('-').map(Number);
  const [nextYear, nextNumber] = shiftMonth(year, number, 1);
  return (
    isoDate >= startOf(year, number, startDay) && isoDate < startOf(nextYear, nextNumber, startDay)
  );
}

export function limitFor(limits: Limit[], categoryId: string, month: string): number | null {
  let best: Limit | null = null;
  for (const limit of limits) {
    if (limit.categoryId !== categoryId || limit.month > month) continue;
    if (best === null || limit.month > best.month) best = limit;
  }
  return best === null ? null : best.amountCents;
}
