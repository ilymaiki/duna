import { MAX_SHORTCUTS, type Category } from '../models';

const DEFAULT_SHORTCUT_IDS: readonly string[] = [
  'housing',
  'groceries',
  'transport',
  'leisure',
  'sporadic',
];

export function defaultShortcuts(categories: readonly Category[]): string[] {
  return DEFAULT_SHORTCUT_IDS.filter((id) =>
    categories.some((category) => category.id === id && !category.archived),
  );
}

export function cleanShortcuts(ids: readonly string[], categories: readonly Category[]): string[] {
  const result: string[] = [];
  for (const id of ids) {
    if (result.includes(id)) {
      continue;
    }
    const category = categories.find((candidate) => candidate.id === id);
    if (category === undefined || category.archived) {
      continue;
    }
    result.push(id);
  }
  return result.slice(0, MAX_SHORTCUTS);
}
