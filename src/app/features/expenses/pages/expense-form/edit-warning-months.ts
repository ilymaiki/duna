import { dateParts } from '../../../../data/values/dates/date';
import { monthKey } from '../../../../data/values/dates/month';
import { compareMonthKeys } from '../../../../data/values/dates/period';

function monthKeyOf(isoDate: string, startDay: number): string {
  const [year, month, day] = dateParts(isoDate);
  return monthKey(new Date(year, month - 1, day), startDay);
}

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
