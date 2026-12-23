import type { Expense } from '../../../../data/models';
import { matchingExpenses } from './history-expenses';

function expense(id: string, categoryId: string, date: string): Expense {
  return { id, categoryId, date, amountCents: 100, title: '' };
}

const EXPENSES = [
  expense('a', 'food', '2026-03-01'),
  expense('b', 'home', '2026-03-05'),
  expense('c', 'food', '2026-03-10'),
];

function ids(expenses: Expense[]): string[] {
  return expenses.map((item) => item.id);
}

describe('matchingExpenses', () => {
  it('keeps every expense without a filter', () => {
    expect(ids(matchingExpenses(EXPENSES, {}))).toEqual(['a', 'b', 'c']);
    expect(ids(matchingExpenses(EXPENSES, { categoryId: null }))).toEqual(['a', 'b', 'c']);
  });

  it('keeps the expenses of one category', () => {
    expect(ids(matchingExpenses(EXPENSES, { categoryId: 'food' }))).toEqual(['a', 'c']);
  });

  it('keeps the expenses between two dates, both included', () => {
    const dates = { start: '2026-03-05', end: '2026-03-10' };
    expect(ids(matchingExpenses(EXPENSES, { dates }))).toEqual(['b', 'c']);
  });

  it('applies the category and the dates together', () => {
    const dates = { start: '2026-03-01', end: '2026-03-05' };
    expect(ids(matchingExpenses(EXPENSES, { categoryId: 'food', dates }))).toEqual(['a']);
  });
});
