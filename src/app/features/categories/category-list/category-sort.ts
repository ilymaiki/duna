import type { CategoryRow } from './category-groups';

export type SortKey = 'pinned' | 'name-asc' | 'name-desc' | 'spent-desc' | 'spent-asc';

export const SORT_OPTIONS: readonly { key: SortKey; label: string }[] = [
  { key: 'pinned', label: 'Fijadas primero' },
  { key: 'name-asc', label: 'Nombre (A-Z)' },
  { key: 'name-desc', label: 'Nombre (Z-A)' },
  { key: 'spent-desc', label: 'Gasto (de más a menos)' },
  { key: 'spent-asc', label: 'Gasto (de menos a más)' },
];

export function isSortKey(value: string): value is SortKey {
  return SORT_OPTIONS.some((option) => option.key === value);
}

const collator = new Intl.Collator('es', { sensitivity: 'base' });

export function sortRows<T extends CategoryRow & { spentCents: number }>(
  rows: readonly T[],
  key: SortKey,
): T[] {
  const byName = (a: T, b: T) => collator.compare(a.name, b.name);
  const sorted = [...rows];
  switch (key) {
    case 'name-asc':
      return sorted.sort(byName);
    case 'name-desc':
      return sorted.sort((a, b) => byName(b, a));
    case 'spent-desc':
      return sorted.sort((a, b) => b.spentCents - a.spentCents || byName(a, b));
    case 'spent-asc':
      return sorted.sort((a, b) => a.spentCents - b.spentCents || byName(a, b));
    default:
      return sorted.sort((a, b) => Number(b.shortcut) - Number(a.shortcut));
  }
}
