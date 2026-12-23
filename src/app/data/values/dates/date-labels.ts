import { addDays, dateFromIso, dateParts } from './date';

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function shortMonth(month: number): string {
  return MONTHS[month - 1].slice(0, 3);
}

function capitalize(text: string): string {
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

export function monthYearLabel(year: number, month: number): string {
  return `${MONTHS[month - 1]} ${year}`;
}

export function capitalizedMonthYearLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  return capitalize(monthYearLabel(year, month));
}

export function dayShortMonthLabel(iso: string): string {
  const [, month, day] = dateParts(iso);
  return `${day} ${shortMonth(month)}`;
}

export function dayShortMonthYearLabel(iso: string): string {
  const [year] = dateParts(iso);
  return `${dayShortMonthLabel(iso)} ${year}`;
}

export function dayMonthLabel(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(
    dateFromIso(iso),
  );
}

export function weekdayDayMonthYearLabel(iso: string): string {
  const [year, month, day] = dateParts(iso);
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export function capitalizedWeekdayDayMonthLabel(date: Date): string {
  return capitalize(
    new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date),
  );
}

export function relativeDayLabel(iso: string, today: string): string {
  if (iso === today) return 'Hoy';
  if (iso === addDays(today, -1)) return 'Ayer';
  const weekday = new Intl.DateTimeFormat('es-ES', { weekday: 'short' })
    .format(dateFromIso(iso))
    .replace('.', '')
    .toLowerCase();
  const label = `${weekday} ${dayShortMonthLabel(iso)}`;
  return iso.slice(0, 4) === today.slice(0, 4) ? label : `${label} ${iso.slice(0, 4)}`;
}
