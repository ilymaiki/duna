import { addDays, isValidIsoDate, shiftMonth } from './date';

const MONTH_KEY = /^(\d{4})-(\d{2})$/;
const YEAR_KEY = /^\d{4}$/;
const DAYS_IN_WEEK = 7;

function weekdayIndex(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setFullYear(year);
  return (date.getDay() + 6) % 7;
}

function keyOf(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

function startOf(year: number, month: number, startDay: number): string {
  return `${keyOf(year, month)}-${String(startDay).padStart(2, '0')}`;
}

// The Monday (ISO) of the week an ISO date belongs to.
export function weekStart(iso: string): string {
  return addDays(iso, -weekdayIndex(iso));
}

// The seven ISO dates of a week, Monday to Sunday.
export function weekDays(mondayIso: string): string[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(mondayIso, index));
}

export function isValidWeekKey(text: string): boolean {
  return isValidIsoDate(text) && weekdayIndex(text) === 0;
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

// Inclusive ISO range of the app month `AAAA-MM`: from its start day to the day before the next one
// (same rule as `isInMonth`).
export function monthRange(month: string, startDay = 1): { start: string; end: string } {
  const [year, number] = month.split('-').map(Number);
  const [nextYear, nextNumber] = shiftMonth(year, number, 1);
  return {
    start: startOf(year, number, startDay),
    end: addDays(startOf(nextYear, nextNumber, startDay), -1),
  };
}

// Every ISO date of the app month, in order.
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
  return keyOf(shiftedYear, shiftedMonth);
}

// The twelve month keys `AAAA-01` to `AAAA-12` of a year.
export function yearMonths(year: number): string[] {
  return Array.from({ length: 12 }, (_, index) => keyOf(year, index + 1));
}

// Negative if `a` is before `b`, zero if equal, positive if after. Month keys sort as text.
export function compareMonthKeys(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
