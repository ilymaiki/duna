import type { AppData } from '../../../../data/models';
import { createDefaultData } from '../../../../data/storage/default-data';
import { buildCategoryListGroups } from './category-list-rows';

function expense(id: string, categoryId: string, amountCents: number, date: string) {
  return { id, categoryId, amountCents, date } as AppData['expenses'][number];
}

function dataWith(expenses: AppData['expenses'] = []): AppData {
  return { ...createDefaultData(), expenses, shortcuts: [] };
}

function rowOf(data: AppData, id: string, month = '2026-10') {
  return buildCategoryListGroups(data, month, 'pinned').active.find((row) => row.id === id)!;
}

describe('buildCategoryListGroups', () => {
  it('adds the expenses of the month of each category', () => {
    const data = dataWith([
      expense('e1', 'housing', 100, '2026-10-01'),
      expense('e2', 'housing', 250, '2026-10-31'),
      expense('e3', 'housing', 999, '2026-09-30'),
      expense('e4', 'leisure', 500, '2026-10-15'),
    ]);
    expect(rowOf(data, 'housing').spentCents).toBe(350);
    expect(rowOf(data, 'leisure').spentCents).toBe(500);
    expect(rowOf(data, 'housing').spent).toContain('3,50');
  });

  it('follows the day the month starts', () => {
    const data = dataWith([
      expense('e1', 'housing', 100, '2026-10-09'),
      expense('e2', 'housing', 200, '2026-11-09'),
    ]);
    data.settings = { ...data.settings, monthStartDay: 10 };
    expect(rowOf(data, 'housing').spentCents).toBe(200);
  });

  it('leaves at zero a category without expenses', () => {
    expect(rowOf(dataWith(), 'housing').spentCents).toBe(0);
  });

  it('only lets delete the categories that can be deleted', () => {
    const data = dataWith([expense('e1', 'own', 100, '2020-01-01')]);
    const [first] = data.categories;
    data.categories.push(
      { ...first, id: 'own', name: 'Own', predefined: false },
      { ...first, id: 'empty', name: 'Empty', predefined: false },
    );
    expect(rowOf(data, 'own').deletable).toBe(false);
    expect(rowOf(data, 'empty').deletable).toBe(true);
  });

  it('sorts the active rows and keeps the archived apart', () => {
    const data = dataWith([expense('e1', 'leisure', 500, '2026-10-15')]);
    data.categories = data.categories.map((category) =>
      category.id === 'housing' ? { ...category, archived: true } : category,
    );
    const groups = buildCategoryListGroups(data, '2026-10', 'spent-desc');
    expect(groups.active[0].id).toBe('leisure');
    expect(groups.active.map((row) => row.id)).not.toContain('housing');
    expect(groups.archived.map((row) => row.id)).toEqual(['housing']);
  });

  it('returns empty groups without categories', () => {
    const data = { ...dataWith(), categories: [] };
    expect(buildCategoryListGroups(data, '2026-10', 'pinned')).toEqual({
      active: [],
      archived: [],
    });
  });
});
