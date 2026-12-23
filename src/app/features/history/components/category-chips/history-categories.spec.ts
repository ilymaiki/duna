import { describe, expect, it } from 'vitest';
import { historyCategories } from './history-categories';
import type { Category, Expense } from '../../../../data/models';

function category(id: string, archived = false): Category {
  return { id, name: id, description: '', predefined: false, archived, icon: 'other', color: 1 };
}

function expense(categoryId: string): Expense {
  return { id: `e-${categoryId}`, categoryId, title: 'x', amountCents: 100, date: '2026-12-01' };
}

function ids(categories: Category[], expenses: Expense[]): string[] {
  return historyCategories({ categories, expenses }).map((c) => c.id);
}

describe('historyCategories', () => {
  it('keeps active categories in JSON order', () => {
    expect(ids([category('b'), category('a'), category('c')], [])).toEqual(['b', 'a', 'c']);
  });

  it('excludes archived categories without expenses', () => {
    expect(ids([category('a'), category('old', true)], [expense('a')])).toEqual(['a']);
  });

  it('puts archived categories with expenses after the active ones', () => {
    const categories = [
      category('old', true),
      category('a'),
      category('older', true),
      category('b'),
    ];
    const result = historyCategories({
      categories,
      expenses: [expense('old'), expense('older')],
    });
    expect(result.map((c) => c.id)).toEqual(['a', 'b', 'old', 'older']);
    expect(result.map((c) => c.archived)).toEqual([false, false, true, true]);
  });
});
