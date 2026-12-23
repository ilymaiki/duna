import { categoryNameKey } from '../../../../data/categories/categories';
import type { Category } from '../../../../data/models';

export function availableForShortcut(
  categories: Category[],
  shortcuts: string[],
  query: string,
): Category[] {
  const used = new Set(shortcuts);
  const key = categoryNameKey(query.trim());
  return categories.filter(
    (category) =>
      !category.archived &&
      !used.has(category.id) &&
      (key === '' || categoryNameKey(category.name).includes(key)),
  );
}
