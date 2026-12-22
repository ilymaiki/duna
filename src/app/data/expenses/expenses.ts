import type { Category, Expense } from '../models';
import { isValidIsoDate } from '../values/date';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, normalizeName } from '../values/name';

export interface ExpenseInput {
  categoryId: string;
  title: string;
  amountCents: number;
  date: string;
  description: string;
}

export interface CleanExpenseOptions {
  /** Archived category that is still accepted (the one an edited expense already has). */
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
