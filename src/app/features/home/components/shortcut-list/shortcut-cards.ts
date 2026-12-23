import type { CategorySummary } from '../../../../data/categories/month-summary';

export function shortcutCards(
  categories: CategorySummary[],
  shortcuts: string[],
): CategorySummary[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  return shortcuts.flatMap((id) => {
    const category = byId.get(id);
    return category === undefined ? [] : [category];
  });
}
