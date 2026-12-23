import type { Expense } from '../../../data/models';
import { addDays, dateFromIso, isoDate } from '../../../data/values/dates/date';
import { monthKey } from '../../../data/values/dates/month';
import {
  DAYS_IN_WEEK,
  monthRange,
  shiftMonthKey,
  weekStart,
} from '../../../data/values/dates/period';
import {
  capitalizedMonthYearLabel,
  dayShortMonthLabel,
} from '../../../data/values/dates/date-labels';

export type PeriodView = 'week' | 'month' | 'year';

export interface PeriodDates {
  start: string;
  end: string;
}

function periodOf(view: PeriodView, date: Date, startDay: number): string {
  switch (view) {
    case 'week':
      return weekStart(isoDate(date));
    case 'month':
      return monthKey(date, startDay);
    case 'year':
      return monthKey(date, startDay).slice(0, 4);
  }
}

export function currentPeriod(view: PeriodView, today: Date, startDay: number): string {
  return periodOf(view, today, startDay);
}

export function shiftPeriod(view: PeriodView, period: string, offset: number): string {
  switch (view) {
    case 'week':
      return addDays(period, offset * DAYS_IN_WEEK);
    case 'month':
      return shiftMonthKey(period, offset);
    case 'year':
      return String(Number(period) + offset);
  }
}

export function oldestPeriod(
  view: PeriodView,
  expenses: Expense[],
  startDay: number,
  today: Date,
): string {
  const current = currentPeriod(view, today, startDay);
  if (expenses.length === 0) {
    return current;
  }
  const oldest = expenses.reduce(
    (min, expense) => (expense.date < min ? expense.date : min),
    expenses[0].date,
  );
  const period = periodOf(view, dateFromIso(oldest), startDay);
  return period > current ? current : period;
}

export function periodDates(view: PeriodView, period: string, startDay: number): PeriodDates {
  switch (view) {
    case 'week':
      return { start: period, end: addDays(period, DAYS_IN_WEEK - 1) };
    case 'month':
      return monthRange(period, startDay);
    case 'year':
      return {
        start: monthRange(`${period}-01`, startDay).start,
        end: monthRange(`${period}-12`, startDay).end,
      };
  }
}

export function periodTitle(view: PeriodView, period: string, startDay: number): string {
  if (view === 'month') {
    return capitalizedMonthYearLabel(period);
  }
  if (view === 'year') {
    return period;
  }
  const { start, end } = periodDates(view, period, startDay);
  const startYear = start.slice(0, 4);
  const endYear = end.slice(0, 4);
  if (startYear !== endYear) {
    return `${dayShortMonthLabel(start)} ${startYear} – ${dayShortMonthLabel(end)} ${endYear}`;
  }
  if (start.slice(5, 7) !== end.slice(5, 7)) {
    return `${dayShortMonthLabel(start)} – ${dayShortMonthLabel(end)} ${endYear}`;
  }
  return `${Number(start.slice(8))} – ${dayShortMonthLabel(end)} ${endYear}`;
}
