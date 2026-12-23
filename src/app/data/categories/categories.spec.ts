import { describe, expect, it } from 'vitest';
import {
  archiveCategory,
  canDeleteCategory,
  categoryNameKey,
  cleanCategoryInput,
  createCategory,
  deleteCategory,
  firstFreeColor,
  isCategoryNameTaken,
  unarchiveCategory,
  updateCategory,
  type CategoryInput,
} from './categories';
import { createDefaultData } from '../storage/default-data';
import type { Category, CategoryColor } from '../models';

function custom(id: string, name = id, color: CategoryColor = 1, archived = false): Category {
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
    const all = ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as CategoryColor[]).map((c) =>
      custom(`c${c}`, `c${c}`, c),
    );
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

function categoryInput(patch: Partial<CategoryInput> = {}): CategoryInput {
  return {
    name: 'Salud',
    description: '',
    icon: 'other',
    color: 6,
    limitCents: null,
    ...patch,
  };
}

const created = { id: 'new', today: new Date(2026, 11, 20), addShortcut: false };

describe('cleanCategoryInput', () => {
  const { categories } = createDefaultData();

  it('trims the name and the description', () => {
    expect(
      cleanCategoryInput(categoryInput({ name: ' Salud ', description: ' x ' }), categories),
    ).toEqual(categoryInput({ description: 'x' }));
  });

  it('returns null for invalid input', () => {
    const invalid: Partial<CategoryInput>[] = [
      { name: '' },
      { name: 'Ocio' },
      { description: 'a'.repeat(51) },
      { icon: 'nope' as CategoryInput['icon'] },
      { color: 99 as CategoryColor },
      { limitCents: -1 },
      { limitCents: 1.5 },
    ];
    for (const patch of invalid) {
      expect(cleanCategoryInput(categoryInput(patch), categories)).toBeNull();
    }
  });
});

describe('createCategory', () => {
  it('adds the category with the given id and its limit in the month of today', () => {
    const data = createDefaultData();
    const next = createCategory(data, categoryInput({ limitCents: 500 }), created);
    expect(next?.categories.at(-1)).toEqual(custom('new', 'Salud', 6));
    expect(next?.limits).toEqual([{ categoryId: 'new', month: '2026-12', amountCents: 500 }]);
    expect(next?.shortcuts).toEqual(data.shortcuts);
    expect(data).toEqual(createDefaultData());
  });

  it('adds the shortcut only when there is room', () => {
    const data = { ...createDefaultData(), shortcuts: [] };
    const options = { ...created, addShortcut: true };
    expect(createCategory(data, categoryInput(), options)?.shortcuts).toEqual(['new']);
    const full = createDefaultData();
    expect(createCategory(full, categoryInput(), options)?.shortcuts).toEqual(full.shortcuts);
  });

  it('returns null for invalid input', () => {
    expect(createCategory(createDefaultData(), categoryInput({ name: '' }), created)).toBeNull();
  });
});

describe('updateCategory', () => {
  it('changes the category and writes its limit in the month of today', () => {
    const data = createDefaultData();
    const next = updateCategory(data, 'leisure', categoryInput({ limitCents: 700 }), created.today);
    expect(next?.categories.find((c) => c.id === 'leisure')?.name).toBe('Salud');
    expect(next?.limits).toEqual([{ categoryId: 'leisure', month: '2026-12', amountCents: 700 }]);
    expect(data).toEqual(createDefaultData());
  });

  it('returns null for an unknown category or invalid input', () => {
    const data = createDefaultData();
    expect(updateCategory(data, 'nope', categoryInput(), created.today)).toBeNull();
    expect(updateCategory(data, 'leisure', categoryInput({ name: '' }), created.today)).toBeNull();
  });
});

describe('archiveCategory and unarchiveCategory', () => {
  it('archives removing the shortcut and unarchives without restoring it', () => {
    const data = createDefaultData();
    const archived = archiveCategory(data, 'leisure')!;
    expect(archived.shortcuts).not.toContain('leisure');
    expect(archived.categories.find((c) => c.id === 'leisure')?.archived).toBe(true);
    const restored = unarchiveCategory(archived, 'leisure');
    expect(restored?.categories).toEqual(data.categories);
    expect(restored?.shortcuts).toEqual(archived.shortcuts);
    expect(data).toEqual(createDefaultData());
  });

  it('returns null when there is nothing to change', () => {
    const data = createDefaultData();
    expect(archiveCategory(data, 'nope')).toBeNull();
    expect(archiveCategory(archiveCategory(data, 'leisure')!, 'leisure')).toBeNull();
    expect(unarchiveCategory(data, 'nope')).toBeNull();
    expect(unarchiveCategory(data, 'leisure')).toBeNull();
  });
});

describe('deleteCategory', () => {
  it('removes the category with its limits and shortcut', () => {
    const data = createCategory(createDefaultData(), categoryInput({ limitCents: 1 }), {
      ...created,
      addShortcut: true,
    })!;
    const next = deleteCategory({ ...data, shortcuts: ['new'] }, 'new');
    expect(next?.categories).toEqual(createDefaultData().categories);
    expect(next?.shortcuts).toEqual([]);
    expect(next?.limits).toEqual([]);
    expect(data.categories.at(-1)?.id).toBe('new');
  });

  it('returns null when it cannot be deleted', () => {
    expect(deleteCategory(createDefaultData(), 'leisure')).toBeNull();
    expect(deleteCategory(createDefaultData(), 'nope')).toBeNull();
  });
});
