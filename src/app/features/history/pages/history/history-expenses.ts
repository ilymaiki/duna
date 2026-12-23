import type { Expense } from '../../../../data/models';
import type { PeriodDates } from '../../logic/period-nav';

export interface ExpenseFilter {
  categoryId?: string | null;
  dates?: PeriodDates;
}

export function matchingExpenses(expenses: Expense[], filter: ExpenseFilter): Expense[] {
  const { categoryId = null, dates } = filter;
  return expenses.filter(
    (expense) =>
      (categoryId === null || expense.categoryId === categoryId) &&
      (dates === undefined || (expense.date >= dates.start && expense.date <= dates.end)),
  );
}
