import type { Category } from '../../../data/models';

export interface CategoryRow {
  id: string;
  name: string;
  icon: Category['icon'];
  color: Category['color'];
  shortcut: boolean;
}

export interface CategoryGroups {
  active: CategoryRow[];
  archived: CategoryRow[];
}

export function groupCategories(
  categories: readonly Category[],
  shortcuts: readonly string[],
): CategoryGroups {
  const groups: CategoryGroups = { active: [], archived: [] };
  for (const category of categories) {
    const row: CategoryRow = {
      id: category.id,
      name: category.name,
      icon: category.icon,
      color: category.color,
      shortcut: shortcuts.includes(category.id),
    };
    (category.archived ? groups.archived : groups.active).push(row);
  }
  return groups;
}
