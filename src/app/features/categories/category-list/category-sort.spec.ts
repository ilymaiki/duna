import { sortRows } from './category-sort';
import type { CategoryRow } from './category-groups';

const row = (id: string, name: string, spentCents: number, shortcut = false) => ({
  id,
  name,
  icon: 'other' as CategoryRow['icon'],
  color: 1 as CategoryRow['color'],
  shortcut,
  spentCents,
});

const rows = [row('b', 'Ocio', 500), row('a', 'Árbol', 900, true), row('c', 'Piso', 500)];
const ids = (list: { id: string }[]) => list.map((r) => r.id);

describe('sortRows', () => {
  it('puts pinned first and keeps the order otherwise', () => {
    expect(ids(sortRows(rows, 'pinned'))).toEqual(['a', 'b', 'c']);
  });

  it('sorts by name ignoring accents, both ways', () => {
    expect(ids(sortRows(rows, 'name-asc'))).toEqual(['a', 'b', 'c']);
    expect(ids(sortRows(rows, 'name-desc'))).toEqual(['c', 'b', 'a']);
  });

  it('sorts by spending, breaking ties by name', () => {
    expect(ids(sortRows(rows, 'spent-desc'))).toEqual(['a', 'b', 'c']);
    expect(ids(sortRows(rows, 'spent-asc'))).toEqual(['b', 'c', 'a']);
  });

  it('does not mutate the input', () => {
    sortRows(rows, 'name-desc');
    expect(ids(rows)).toEqual(['b', 'a', 'c']);
  });
});
