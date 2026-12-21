import type { Expense } from '../../data/models';
import { addDays } from '../../data/values/date';
import { monthKey } from '../../data/values/month';

export interface DayGroup {
  date: string;
  totalCents: number;
  expenses: Expense[];
}

export interface MonthGroup {
  month: string;
  totalCents: number;
  days: DayGroup[];
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function parseIso(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setFullYear(year);
  return date;
}

export function groupExpensesByDay(expenses: Expense[], startDay: number): MonthGroup[] {
  const ordered = expenses
    .map((expense, index) => ({ expense, index }))
    .sort((a, b) => {
      if (a.expense.date !== b.expense.date) return a.expense.date < b.expense.date ? 1 : -1;
      return b.index - a.index;
    });
  const months: MonthGroup[] = [];
  for (const { expense } of ordered) {
    const month = monthKey(parseIso(expense.date), startDay);
    let monthGroup = months[months.length - 1];
    if (monthGroup === undefined || monthGroup.month !== month) {
      monthGroup = { month, totalCents: 0, days: [] };
      months.push(monthGroup);
    }
    let dayGroup = monthGroup.days[monthGroup.days.length - 1];
    if (dayGroup === undefined || dayGroup.date !== expense.date) {
      dayGroup = { date: expense.date, totalCents: 0, expenses: [] };
      monthGroup.days.push(dayGroup);
    }
    dayGroup.expenses.push(expense);
    dayGroup.totalCents += expense.amountCents;
    monthGroup.totalCents += expense.amountCents;
  }
  return months;
}

export function dayLabel(iso: string, today: string): string {
  if (iso === today) return 'Hoy';
  if (iso === addDays(today, -1)) return 'Ayer';
  const date = parseIso(iso);
  const weekday = new Intl.DateTimeFormat('es-ES', { weekday: 'short' })
    .format(date)
    .replace('.', '')
    .toLowerCase();
  const label = `${weekday} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return iso.slice(0, 4) === today.slice(0, 4) ? label : `${label} ${iso.slice(0, 4)}`;
}
