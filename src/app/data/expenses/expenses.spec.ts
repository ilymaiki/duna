import { describe, expect, it } from 'vitest';
import { MAX_DESCRIPTION_LENGTH } from '../values/text/name';
import { createDefaultData } from '../storage/default-data';
import {
  addExpense,
  cleanExpenseInput,
  deleteAllExpenses,
  deleteExpense,
  updateExpense,
  type ExpenseInput,
} from './expenses';
import type { Category } from '../models';

const categories: Category[] = [
  {
    id: 'a',
    name: 'Ocio',
    description: '',
    predefined: false,
    archived: false,
    icon: 'other',
    color: 1,
  },
  {
    id: 'b',
    name: 'Café',
    description: '',
    predefined: false,
    archived: true,
    icon: 'other',
    color: 2,
  },
];

const today = '2026-12-20';

function input(patch: Partial<ExpenseInput> = {}): ExpenseInput {
  return {
    categoryId: 'a',
    title: 'Cine',
    amountCents: 1050,
    date: today,
    description: '',
    ...patch,
  };
}

describe('cleanExpenseInput', () => {
  it('returns a normalized expense without description when empty', () => {
    expect(
      cleanExpenseInput(input({ title: '  Cine   club ', description: '   ' }), categories, today),
    ).toEqual({
      categoryId: 'a',
      title: 'Cine club',
      amountCents: 1050,
      date: today,
    });
  });

  it('trims the description', () => {
    expect(
      cleanExpenseInput(input({ description: '  nota ' }), categories, today)?.description,
    ).toBe('nota');
  });

  it.each([
    ['unknown category', { categoryId: 'z' }],
    ['archived category', { categoryId: 'b' }],
    ['empty title', { title: '   ' }],
    ['title of 26 characters', { title: 'x'.repeat(26) }],
    ['zero amount', { amountCents: 0 }],
    ['negative amount', { amountCents: -5 }],
    ['non integer amount', { amountCents: 1.5 }],
    ['unsafe amount', { amountCents: Number.MAX_SAFE_INTEGER + 1 }],
    ['NaN amount', { amountCents: Number.NaN }],
    ['invalid date', { date: '2026-02-30' }],
    ['malformed date', { date: 'hoy' }],
    ['future date', { date: '2026-12-21' }],
    ['description of 51 characters', { description: 'x'.repeat(MAX_DESCRIPTION_LENGTH + 1) }],
  ] as [string, Partial<ExpenseInput>][])('rejects %s', (_name, patch) => {
    expect(cleanExpenseInput(input(patch), categories, today)).toBeNull();
  });

  describe('allowArchivedCategoryId', () => {
    const withTwoArchived: Category[] = [...categories, { ...categories[1], id: 'c', name: 'Bar' }];

    it('accepts the allowed archived category', () => {
      expect(
        cleanExpenseInput(input({ categoryId: 'b' }), withTwoArchived, today, {
          allowArchivedCategoryId: 'b',
        })?.categoryId,
      ).toBe('b');
    });

    it('rejects another archived category', () => {
      expect(
        cleanExpenseInput(input({ categoryId: 'c' }), withTwoArchived, today, {
          allowArchivedCategoryId: 'b',
        }),
      ).toBeNull();
    });

    it('rejects an archived category without the option', () => {
      expect(cleanExpenseInput(input({ categoryId: 'b' }), withTwoArchived, today)).toBeNull();
    });
  });

  it.each([
    ['amount of 1 cent', { amountCents: 1 }],
    ['date equal to today', { date: today }],
    ['past date', { date: '2026-01-01' }],
    ['title of 25 characters', { title: 'x'.repeat(25) }],
    ['description of 50 characters', { description: 'x'.repeat(MAX_DESCRIPTION_LENGTH) }],
  ] as [string, Partial<ExpenseInput>][])('accepts %s', (_name, patch) => {
    expect(cleanExpenseInput(input(patch), categories, today)).not.toBeNull();
  });
});

describe('expense changes', () => {
  const day = new Date(2026, 11, 20);
  const base = { ...createDefaultData(), categories };
  const added = addExpense(base, input(), { id: 'e1', today: day })!;

  it('adds the expense with the given id without touching the input', () => {
    expect(added.expenses).toEqual([
      { id: 'e1', categoryId: 'a', title: 'Cine', amountCents: 1050, date: today },
    ]);
    expect(base.expenses).toEqual([]);
  });

  it('does not add an expense dated after today', () => {
    expect(addExpense(base, input({ date: '2026-12-21' }), { id: 'e2', today: day })).toBeNull();
  });

  it('replaces the expense keeping its id', () => {
    const next = updateExpense(added, 'e1', input({ title: 'Teatro' }), day);
    expect(next?.expenses).toEqual([{ ...added.expenses[0], title: 'Teatro' }]);
    expect(added.expenses[0].title).toBe('Cine');
  });

  it('returns null updating an unknown expense or with invalid input', () => {
    expect(updateExpense(added, 'nope', input(), day)).toBeNull();
    expect(updateExpense(added, 'e1', input({ title: '' }), day)).toBeNull();
  });

  it('deletes one expense or all of them without touching the input', () => {
    expect(deleteExpense(added, 'e1')?.expenses).toEqual([]);
    expect(deleteExpense(added, 'nope')).toBeNull();
    expect(deleteAllExpenses(added).expenses).toEqual([]);
    expect(added.expenses).toHaveLength(1);
  });
});
