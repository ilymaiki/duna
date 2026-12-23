import type { Expense } from '../../../data/models';
import { dateFromIso } from '../../../data/values/dates/date';
import { monthKey } from '../../../data/values/dates/month';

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

export function groupExpensesByDay(expenses: Expense[], startDay: number): MonthGroup[] {
  const ordered = expenses
    .map((expense, index) => ({ expense, index }))
    .sort((a, b) => {
      if (a.expense.date !== b.expense.date) return a.expense.date < b.expense.date ? 1 : -1;
      return b.index - a.index;
    });
  const months: MonthGroup[] = [];
  for (const { expense } of ordered) {
    const month = monthKey(dateFromIso(expense.date), startDay);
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
