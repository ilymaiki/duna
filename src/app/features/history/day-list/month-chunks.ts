export const INITIAL_MONTHS = 2;
export const MONTHS_STEP = 2;

export function nextMonthCount(count: number, total: number): number {
  return Math.min(count + MONTHS_STEP, total);
}

export function hasMoreMonths(count: number, total: number): boolean {
  return count < total;
}
