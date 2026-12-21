import { monthKey } from '../../../data/values/month';
import { compareMonthKeys } from '../../../data/values/period';

function monthKeyOf(isoDate: string, startDay: number): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return monthKey(new Date(year, month - 1, day), startDay);
}

// The app months, before the current one, that an edit changes: the one of the original date and the
// one of the new date. Sorted and without duplicates; empty when both are in the current month or later.
export function editWarningMonths(
  originalDate: string,
  newDate: string,
  today: string,
  startDay = 1,
): string[] {
  const current = monthKeyOf(today, startDay);
  const months = [monthKeyOf(originalDate, startDay), monthKeyOf(newDate, startDay)].filter(
    (month) => compareMonthKeys(month, current) < 0,
  );
  return [...new Set(months)].sort(compareMonthKeys);
}
