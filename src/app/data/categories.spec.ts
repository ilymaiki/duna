import { describe, expect, it } from 'vitest';
import {
  canDeleteCategory,
  categoryNameKey,
  firstFreeColor,
  isCategoryNameTaken,
  setLimitForMonth,
} from './categories';
import { createDefaultData } from './default-data';
import type { Category, CategoryColor, Limit } from './models';

function custom(
  id: string,
  name = id,
  color: CategoryColor = 1,
  archived = false,
): Category {
  return { id, name, description: '', predefined: false, archived, icon: 'other', color };
}

describe('categoryNameKey', () => {
  it('lowercases and removes accents', () => {
    expect(categoryNameKey('Educación')).toBe('educacion');
    expect(categoryNameKey('ÁÉÍÓÚ ñ')).toBe('aeiou n');
  });
});

describe('isCategoryNameTaken', () => {
  const categories = [custom('a', 'Ocio'), custom('b', 'Café', 2, true)];

  it('ignores case and accents', () => {
    expect(isCategoryNameTaken('ocio', categories)).toBe(true);
    expect(isCategoryNameTaken('CAFE', categories)).toBe(true);
  });

  it('checks archived categories too', () => {
    expect(isCategoryNameTaken('Café', categories)).toBe(true);
  });

  it('returns false for a free name', () => {
    expect(isCategoryNameTaken('Salud', categories)).toBe(false);
  });

  it('ignores the excepted id', () => {
    expect(isCategoryNameTaken('Ocio', categories, 'a')).toBe(false);
    expect(isCategoryNameTaken('Ocio', categories, 'b')).toBe(true);
  });
});

describe('firstFreeColor', () => {
  it('returns 1 for an empty list', () => {
    expect(firstFreeColor([])).toBe(1);
  });

  it('returns the first color not used by an active category', () => {
    expect(firstFreeColor([custom('a', 'a', 1), custom('b', 'b', 3)])).toBe(2);
  });

  it('ignores archived categories', () => {
    expect(firstFreeColor([custom('a', 'a', 1, true), custom('b', 'b', 2)])).toBe(1);
  });

  it('returns 1 when all colors are used', () => {
    const all = ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as CategoryColor[]).map((c) => custom(`c${c}`, `c${c}`, c));
    expect(firstFreeColor(all)).toBe(1);
  });
});

describe('canDeleteCategory', () => {
  function dataWith(): ReturnType<typeof createDefaultData> {
    const data = createDefaultData();
    data.categories.push(custom('mine'), custom('used'));
    data.expenses.push({
      id: 'e1',
      categoryId: 'used',
      title: 'x',
      amountCents: 100,
      date: '2026-12-01',
    });
    return data;
  }

  it('allows a custom category without expenses', () => {
    expect(canDeleteCategory(dataWith(), 'mine')).toBe(true);
  });

  it('rejects a missing category', () => {
    expect(canDeleteCategory(dataWith(), 'nope')).toBe(false);
  });

  it('rejects a predefined category', () => {
    expect(canDeleteCategory(dataWith(), 'housing')).toBe(false);
  });

  it('rejects a category with expenses', () => {
    expect(canDeleteCategory(dataWith(), 'used')).toBe(false);
  });
});

describe('setLimitForMonth', () => {
  const limits: Limit[] = [
    { categoryId: 'a', month: '2026-10', amountCents: 5000 },
    { categoryId: 'b', month: '2026-12', amountCents: 1000 },
  ];

  it('returns the same list when the inherited limit already matches', () => {
    expect(setLimitForMonth(limits, 'a', '2026-12', 5000)).toBe(limits);
  });

  it('returns the same list when there is no limit and none is set', () => {
    expect(setLimitForMonth(limits, 'c', '2026-12', null)).toBe(limits);
  });

  it('adds an entry when the month has none', () => {
    const result = setLimitForMonth(limits, 'a', '2026-12', 7000);
    expect(result).toEqual([...limits, { categoryId: 'a', month: '2026-12', amountCents: 7000 }]);
    expect(limits).toHaveLength(2);
  });

  it('replaces the entry of that category and month', () => {
    const result = setLimitForMonth(limits, 'b', '2026-12', 2000);
    expect(result).toEqual([
      limits[0],
      { categoryId: 'b', month: '2026-12', amountCents: 2000 },
    ]);
  });

  it('writes null to remove an inherited limit', () => {
    const result = setLimitForMonth(limits, 'a', '2026-12', null);
    expect(result).toEqual([...limits, { categoryId: 'a', month: '2026-12', amountCents: null }]);
  });

  it('replaces the entry of the month with null', () => {
    const result = setLimitForMonth(limits, 'b', '2026-12', null);
    expect(result[1]).toEqual({ categoryId: 'b', month: '2026-12', amountCents: null });
  });
});
