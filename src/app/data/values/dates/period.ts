import { addDays, dateFromIso, isValidIsoDate, shiftMonth, weekdayIndex } from './date';
import { monthKeyFor, monthStartDate } from './month';

const MONTH_KEY = /^(\d{4})-(\d{2})$/;
const YEAR_KEY = /^\d{4}$/;
export const DAYS_IN_WEEK = 7;

export function weekStart(iso: string): string {
  return addDays(iso, -weekdayIndex(dateFromIso(iso)));
}

export function weekDays(mondayIso: string): string[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(mondayIso, index));
}

export function isValidWeekKey(text: string): boolean {
  return isValidIsoDate(text) && weekdayIndex(dateFromIso(text)) === 0;
}

export function isValidMonthKey(text: string): boolean {
  const match = MONTH_KEY.exec(text);
  if (!match) {
    return false;
  }
  const month = Number(match[2]);
  return month >= 1 && month <= 12;
}

export function isValidYearKey(text: string): boolean {
  return YEAR_KEY.test(text);
}

export function monthRange(month: string, startDay = 1): { start: string; end: string } {
  const [year, number] = month.split('-').map(Number);
  const [nextYear, nextNumber] = shiftMonth(year, number, 1);
  return {
    start: monthStartDate(year, number, startDay),
    end: addDays(monthStartDate(nextYear, nextNumber, startDay), -1),
  };
}

export function monthDays(month: string, startDay = 1): string[] {
  const { start, end } = monthRange(month, startDay);
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

export function shiftMonthKey(month: string, offset: number): string {
  const [year, number] = month.split('-').map(Number);
  const [shiftedYear, shiftedMonth] = shiftMonth(year, number, offset);
  return monthKeyFor(shiftedYear, shiftedMonth);
}

export function yearMonths(year: number): string[] {
  return Array.from({ length: 12 }, (_, index) => monthKeyFor(year, index + 1));
}

export function compareMonthKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
