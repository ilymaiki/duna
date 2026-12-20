import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../storage/default-data';
import { MAX_SHORTCUTS, type Category } from '../models';
import { cleanShortcuts, defaultShortcuts } from './shortcuts';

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
