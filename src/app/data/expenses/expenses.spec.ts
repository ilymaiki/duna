import { describe, expect, it } from 'vitest';
import { cleanExpenseInput, MAX_DESCRIPTION_LENGTH, type ExpenseInput } from './expenses';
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
    ['title of 31 characters', { title: 'x'.repeat(31) }],
    ['zero amount', { amountCents: 0 }],
    ['negative amount', { amountCents: -5 }],
    ['non integer amount', { amountCents: 1.5 }],
    ['unsafe amount', { amountCents: Number.MAX_SAFE_INTEGER + 1 }],
    ['NaN amount', { amountCents: Number.NaN }],
    ['invalid date', { date: '2026-02-30' }],
    ['malformed date', { date: 'hoy' }],
    ['future date', { date: '2026-12-21' }],
    ['description of 201 characters', { description: 'x'.repeat(MAX_DESCRIPTION_LENGTH + 1) }],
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
    ['title of 30 characters', { title: 'x'.repeat(30) }],
    ['description of 200 characters', { description: 'x'.repeat(MAX_DESCRIPTION_LENGTH) }],
  ] as [string, Partial<ExpenseInput>][])('accepts %s', (_name, patch) => {
    expect(cleanExpenseInput(input(patch), categories, today)).not.toBeNull();
  });
});
