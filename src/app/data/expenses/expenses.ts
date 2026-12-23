import type { AppData, Category, Expense } from '../models';
import { isoDate, isValidIsoDate } from '../values/dates/date';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, normalizeName } from '../values/text/name';

export interface ExpenseInput {
  categoryId: string;
  title: string;
  amountCents: number;
  date: string;
  description: string;
}

export interface CleanExpenseOptions {
  allowArchivedCategoryId?: string;
}

export function cleanExpenseInput(
  input: ExpenseInput,
  categories: Category[],
  today: string,
  options: CleanExpenseOptions = {},
): Omit<Expense, 'id'> | null {
  const category = categories.find((item) => item.id === input.categoryId);
  const title = normalizeName(input.title, MAX_TITLE_LENGTH);
  const description = input.description.trim();
  if (
    category === undefined ||
    (category.archived && category.id !== options.allowArchivedCategoryId) ||
    title === null ||
    !Number.isSafeInteger(input.amountCents) ||
    input.amountCents <= 0 ||
    !isValidIsoDate(input.date) ||
    input.date > today ||
    Array.from(description).length > MAX_DESCRIPTION_LENGTH
  ) {
    return null;
  }
  const expense: Omit<Expense, 'id'> = {
    categoryId: category.id,
    title,
    amountCents: input.amountCents,
    date: input.date,
  };
  if (description !== '') {
    expense.description = description;
  }
  return expense;
}

export function addExpense(
  data: AppData,
  input: ExpenseInput,
  { id, today }: { id: string; today: Date },
): AppData | null {
  const clean = cleanExpenseInput(input, data.categories, isoDate(today));
  return clean === null ? null : { ...data, expenses: [...data.expenses, { id, ...clean }] };
}

export function updateExpense(
  data: AppData,
  id: string,
  input: ExpenseInput,
  today: Date,
): AppData | null {
  const current = data.expenses.find((e) => e.id === id);
  if (current === undefined) {
    return null;
  }
  const clean = cleanExpenseInput(input, data.categories, isoDate(today), {
    allowArchivedCategoryId: current.categoryId,
  });
  if (clean === null) {
    return null;
  }
  return { ...data, expenses: data.expenses.map((e) => (e.id === id ? { id, ...clean } : e)) };
}

export function deleteExpense(data: AppData, id: string): AppData | null {
  if (!data.expenses.some((e) => e.id === id)) {
    return null;
  }
  return { ...data, expenses: data.expenses.filter((e) => e.id !== id) };
}

export function deleteAllExpenses(data: AppData): AppData {
  return { ...data, expenses: [] };
}
