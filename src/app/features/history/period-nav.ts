import type { Expense } from '../../data/models';
import { addDays, isoDate } from '../../data/values/date';
import { monthKey } from '../../data/values/month';
import { monthRange, shiftMonthKey, weekStart } from '../../data/values/period';
import { monthTitle } from '../home/month-summary';

export type PeriodView = 'week' | 'month' | 'year';

export interface PeriodDates {
  start: string;
  end: string;
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DAYS_IN_WEEK = 7;

function parseIso(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setFullYear(year);
  return date;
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

function dayText(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]}`;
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
  const period = periodOf(view, parseIso(oldest), startDay);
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
    return monthTitle(period);
  }
  if (view === 'year') {
    return period;
  }
  const { start, end } = periodDates(view, period, startDay);
  const startYear = start.slice(0, 4);
  const endYear = end.slice(0, 4);
  if (startYear !== endYear) {
    return `${dayText(start)} ${startYear} – ${dayText(end)} ${endYear}`;
  }
  if (start.slice(5, 7) !== end.slice(5, 7)) {
    return `${dayText(start)} – ${dayText(end)} ${endYear}`;
  }
  return `${Number(start.slice(8))} – ${dayText(end)} ${endYear}`;
}
