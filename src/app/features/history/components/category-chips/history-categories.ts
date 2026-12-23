import type { AppData, Category } from '../../../../data/models';

export function historyCategories(data: Pick<AppData, 'categories' | 'expenses'>): Category[] {
  const withExpenses = new Set(data.expenses.map((expense) => expense.categoryId));
  const active = data.categories.filter((category) => !category.archived);
  const archived = data.categories.filter(
    (category) => category.archived && withExpenses.has(category.id),
  );
  return [...active, ...archived];
}
