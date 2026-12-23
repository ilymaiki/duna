import { describe, expect, it } from 'vitest';
import { groupExpensesByDay } from './day-groups';
import type { Expense } from '../../../data/models';

function expense(id: string, date: string, amountCents = 100): Expense {
  return { id, categoryId: 'a', title: id, amountCents, date };
}

function ids(expenses: Expense[]): string[] {
  return expenses.map((e) => e.id);
}

describe('groupExpensesByDay', () => {
  it('returns no groups without expenses', () => {
    expect(groupExpensesByDay([], 1)).toEqual([]);
  });

  it('groups by calendar month, most recent first, with totals', () => {
    const groups = groupExpensesByDay(
      [
        expense('a', '2026-10-05', 100),
        expense('b', '2026-12-14', 250),
        expense('c', '2026-11-30', 300),
        expense('d', '2026-12-02', 50),
      ],
      1,
    );
    expect(groups.map((g) => g.month)).toEqual(['2026-12', '2026-11', '2026-10']);
    expect(groups.map((g) => g.totalCents)).toEqual([300, 300, 100]);
    expect(groups[0].days.map((d) => d.date)).toEqual(['2026-12-14', '2026-12-02']);
    expect(groups[0].days.map((d) => d.totalCents)).toEqual([250, 50]);
  });

  it('groups by app month with a start day of 25', () => {
    const groups = groupExpensesByDay(
      [
        expense('a', '2026-11-24'),
        expense('b', '2026-11-25'),
        expense('c', '2026-12-24'),
        expense('d', '2026-12-25'),
        expense('e', '2027-01-03'),
      ],
      25,
    );
    expect(groups.map((g) => g.month)).toEqual(['2026-12', '2026-11', '2026-10']);
    expect(groups.map((g) => ids(g.days.flatMap((d) => d.expenses)))).toEqual([
      ['e', 'd'],
      ['c', 'b'],
      ['a'],
    ]);
  });

  it('puts the expense added later first on the same date', () => {
    const groups = groupExpensesByDay(
      [
        expense('first', '2026-12-14', 100),
        expense('other', '2026-12-10'),
        expense('second', '2026-12-14', 200),
      ],
      1,
    );
    const day = groups[0].days[0];
    expect(ids(day.expenses)).toEqual(['second', 'first']);
    expect(day.totalCents).toBe(300);
  });

  it('does not mutate the input', () => {
    const input = [expense('a', '2026-01-01'), expense('b', '2026-02-01')];
    groupExpensesByDay(input, 1);
    expect(ids(input)).toEqual(['a', 'b']);
  });
});
