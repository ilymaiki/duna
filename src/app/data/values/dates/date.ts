const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateParts(iso: string): [number, number, number] {
  const [year, month, day] = iso.split('-').map(Number);
  return [year, month, day];
}

export function dateFromIso(iso: string): Date {
  const [year, month, day] = dateParts(iso);
  const date = new Date(year, month - 1, day);
  date.setFullYear(year);
  return date;
}

export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function isValidIsoDate(text: string): boolean {
  const match = ISO_DATE.exec(text);
  if (!match) {
    return false;
  }
  const [year, month, day] = dateParts(text);
  const date = dateFromIso(text);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function addDays(iso: string, days: number): string {
  const date = dateFromIso(iso);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

export function daysInMonth(year: number, month: number): number {
  const date = new Date(year, month, 0);
  date.setFullYear(year);
  return date.getDate();
}

export function firstWeekdayIndex(year: number, month: number): number {
  const date = new Date(year, month - 1, 1);
  date.setFullYear(year);
  return weekdayIndex(date);
}

export function shiftMonth(year: number, month: number, offset: number): [number, number] {
  const index = year * 12 + (month - 1) + offset;
  return [Math.floor(index / 12), (index % 12) + 1];
}
