import { shiftMonth } from './date';

export function monthKeyFor(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function monthKey(date: Date, startDay = 1): string {
  if (date.getDate() >= startDay) {
    return monthKeyFor(date.getFullYear(), date.getMonth() + 1);
  }
  const [year, month] = shiftMonth(date.getFullYear(), date.getMonth() + 1, -1);
  return monthKeyFor(year, month);
}

export function monthStartDate(year: number, month: number, startDay: number): string {
  return `${monthKeyFor(year, month)}-${String(startDay).padStart(2, '0')}`;
}

export function isInMonth(isoDate: string, month: string, startDay = 1): boolean {
  const [year, number] = month.split('-').map(Number);
  const [nextYear, nextNumber] = shiftMonth(year, number, 1);
  return (
    isoDate >= monthStartDate(year, number, startDay) &&
    isoDate < monthStartDate(nextYear, nextNumber, startDay)
  );
}
