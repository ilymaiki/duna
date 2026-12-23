import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../storage/default-data';
import { MAX_SHORTCUTS, type Category } from '../models';
import {
  cleanShortcuts,
  defaultShortcuts,
  addShortcut,
  moveShortcut,
  removeShortcut,
} from './shortcuts';

function custom(id: string, archived = false): Category {
  return { id, name: id, description: '', predefined: false, archived, icon: 'other', color: 1 };
}

describe('defaultShortcuts', () => {
  it('returns the five predefined ids in order', () => {
    expect(defaultShortcuts(createDefaultData().categories)).toEqual([
      'housing',
      'groceries',
      'transport',
      'leisure',
      'sporadic',
    ]);
  });

  it('skips archived and missing predefined categories', () => {
    const categories = createDefaultData().categories.filter((c) => c.id !== 'transport');
    categories.find((c) => c.id === 'leisure')!.archived = true;
    expect(defaultShortcuts(categories)).toEqual(['housing', 'groceries', 'sporadic']);
  });

  it('ignores custom categories', () => {
    expect(defaultShortcuts([custom('a')])).toEqual([]);
  });
});

describe('cleanShortcuts', () => {
  const categories = [custom('a'), custom('b'), custom('c', true)];

  it('keeps valid ids in order', () => {
    expect(cleanShortcuts(['b', 'a'], categories)).toEqual(['b', 'a']);
  });

  it('removes unknown and archived ids', () => {
    expect(cleanShortcuts(['x', 'a', 'c'], categories)).toEqual(['a']);
  });

  it('removes duplicates keeping the first', () => {
    expect(cleanShortcuts(['b', 'a', 'b'], categories)).toEqual(['b', 'a']);
  });

  it('cuts at the maximum', () => {
    const many = Array.from({ length: 7 }, (_, i) => custom(`c${i}`));
    const result = cleanShortcuts(
      many.map((c) => c.id),
      many,
    );
    expect(result).toEqual(['c0', 'c1', 'c2', 'c3', 'c4']);
    expect(result).toHaveLength(MAX_SHORTCUTS);
  });

  it('accepts an empty list', () => {
    expect(cleanShortcuts([], categories)).toEqual([]);
  });
});

describe('addShortcut', () => {
  const data = { ...createDefaultData(), shortcuts: ['housing'] };

  it('adds it at the end without touching the input', () => {
    expect(addShortcut(data, 'leisure')?.shortcuts).toEqual(['housing', 'leisure']);
    expect(data.shortcuts).toEqual(['housing']);
  });

  it('returns null for a duplicate, unknown, archived or a sixth shortcut', () => {
    const archived = {
      ...data,
      categories: data.categories.map((c) => ({ ...c, archived: true })),
    };
    expect(addShortcut(data, 'housing')).toBeNull();
    expect(addShortcut(data, 'nope')).toBeNull();
    expect(addShortcut(archived, 'leisure')).toBeNull();
    expect(addShortcut({ ...data, shortcuts: ['a', 'b', 'c', 'd', 'e'] }, 'leisure')).toBeNull();
  });
});

describe('removeShortcut', () => {
  const data = createDefaultData();

  it('removes it without touching the input', () => {
    expect(removeShortcut(data, 'housing')?.shortcuts).not.toContain('housing');
    expect(data).toEqual(createDefaultData());
  });

  it('returns null when it is not a shortcut', () => {
    expect(removeShortcut(data, 'nope')).toBeNull();
  });
});

describe('moveShortcut', () => {
  const data = { ...createDefaultData(), shortcuts: ['a', 'b', 'c'] };

  it('moves it without touching the input', () => {
    expect(moveShortcut(data, 0, 2)?.shortcuts).toEqual(['b', 'c', 'a']);
    expect(data.shortcuts).toEqual(['a', 'b', 'c']);
  });

  it('returns null for positions out of range or with decimals', () => {
    expect(moveShortcut(data, -1, 0)).toBeNull();
    expect(moveShortcut(data, 0, -1)).toBeNull();
    expect(moveShortcut(data, 3, 0)).toBeNull();
    expect(moveShortcut(data, 0, 3)).toBeNull();
    expect(moveShortcut(data, 0.5, 1)).toBeNull();
    expect(moveShortcut(data, 0, 0.5)).toBeNull();
  });
});
