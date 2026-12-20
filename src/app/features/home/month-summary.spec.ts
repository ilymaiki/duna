import { describe, expect, it } from 'vitest';
import type { AppData, Category, Expense, Limit } from '../../data/models';
import {
  buildBudget,
  buildSegments,
  categoryMonthExpenses,
  limitPercent,
  limitStatus,
  monthTitle,
  summarizeCategory,
  summarizeMonth,
} from './month-summary';
import type { CategorySummary } from './month-summary';

function category(id: string, archived = false): Category {
  return {
    id,
    name: id,
    description: '',
    predefined: false,
    archived,
    icon: 'home' as Category['icon'],
    color: 1,
  };
}

function expense(categoryId: string, date: string, amountCents: number): Expense {
  return { id: `${categoryId}-${date}-${amountCents}`, categoryId, title: 't', date, amountCents };
}

function limit(categoryId: string, month: string, amountCents: number): Limit {
  return { categoryId, month, amountCents };
}

function data(parts: Partial<AppData>): AppData {
  return {
    version: 1,
    settings: {
      currency: 'EUR',
      name: 'Ana',
      welcomed: true,
      reduceMotion: false,
      theme: 'system',
      monthStartDay: 1,
      moneyFormat: 'comma',
    },
    categories: [category('a')],
    shortcuts: [],
    expenses: [],
    limits: [],
    ...parts,
  };
}

describe('monthTitle', () => {
  it('titles January and December', () => {
    expect(monthTitle('2026-01')).toBe('Enero 2026');
    expect(monthTitle('2026-12')).toBe('Diciembre 2026');
  });
});

describe('limitStatus / limitPercent', () => {
  it('applies the thresholds', () => {
    expect(limitStatus(7900, 10000)).toBe('success');
    expect(limitStatus(8000, 10000)).toBe('warning');
    expect(limitStatus(10000, 10000)).toBe('warning');
    expect(limitStatus(10100, 10000)).toBe('danger');
  });

  it('handles limit 0', () => {
    expect(limitStatus(1, 0)).toBe('danger');
    expect(limitStatus(0, 0)).toBe('success');
    expect(limitPercent(100, 0)).toBe(0);
  });

  it('rounds the percent down', () => {
    expect(limitPercent(7999, 10000)).toBe(79);
    expect(limitPercent(10100, 10000)).toBe(101);
    expect(limitPercent(1, 3)).toBe(33);
  });
});

describe('summarizeMonth', () => {
  it.each([
    ['2026-02', '2026-02-28', '2026-03-01'],
    ['2026-04', '2026-04-30', '2026-05-01'],
    ['2026-12', '2026-12-31', '2027-01-01'],
  ])('month %s counts its last day but not the next day 1', (month, last, next) => {
    const result = summarizeMonth(
      data({
        expenses: [
          expense('a', `${month}-01`, 100),
          expense('a', last, 200),
          expense('a', next, 400),
        ],
      }),
      month,
    );
    expect(result.totalCents).toBe(300);
    expect(result.categories[0].spentCents).toBe(300);
  });

  it('fills limit, percent and status', () => {
    const result = summarizeMonth(
      data({
        expenses: [expense('a', '2026-12-05', 9000)],
        limits: [limit('a', '2026-10', 10000)],
      }),
      '2026-12',
    );
    expect(result.categories[0]).toMatchObject({
      limitCents: 10000,
      percent: 90,
      status: 'warning',
    });
  });

  it('uses the month limit over the inherited one', () => {
    const result = summarizeMonth(
      data({ limits: [limit('a', '2026-10', 10000), limit('a', '2026-12', 5000)] }),
      '2026-12',
    );
    expect(result.categories[0].limitCents).toBe(5000);
  });

  it('returns nulls without limit', () => {
    const result = summarizeMonth(data({ expenses: [expense('a', '2026-12-05', 100)] }), '2026-12');
    expect(result.categories[0]).toMatchObject({
      limitCents: null,
      remainingCents: null,
      percent: null,
      status: null,
    });
    expect(result.budget).toBeNull();
  });

  it('gives what is left of each limit, negative when exceeded', () => {
    const under = summarizeMonth(
      data({
        expenses: [expense('a', '2026-12-05', 4530)],
        limits: [limit('a', '2026-12', 20000)],
      }),
      '2026-12',
    );
    expect(under.categories[0].remainingCents).toBe(15470);
    const over = summarizeMonth(
      data({ expenses: [expense('a', '2026-12-05', 6200)], limits: [limit('a', '2026-12', 5000)] }),
      '2026-12',
    );
    expect(over.categories[0].remainingCents).toBe(-1200);
  });

  it('builds the budget only from active categories with a limit', () => {
    const result = summarizeMonth(
      data({
        categories: [category('a'), category('b'), category('c'), category('d', true)],
        expenses: [
          expense('a', '2026-12-05', 4530),
          expense('b', '2026-12-05', 6200),
          expense('c', '2026-12-05', 1240),
          expense('d', '2026-12-05', 999),
        ],
        limits: [
          limit('a', '2026-12', 20000),
          limit('b', '2026-11', 5000),
          limit('d', '2026-12', 100),
        ],
      }),
      '2026-12',
    );
    expect(result.budget).toEqual({ limitCents: 25000, spentCents: 10730, remainingCents: 14270 });
  });

  it('hides archived categories but counts their expenses in the total', () => {
    const result = summarizeMonth(
      data({
        categories: [category('a'), category('b', true)],
        expenses: [expense('a', '2026-12-05', 100), expense('b', '2026-12-06', 250)],
      }),
      '2026-12',
    );
    expect(result.categories.map((c) => c.id)).toEqual(['a']);
    expect(result.totalCents).toBe(350);
  });
});

describe('summarizeCategory', () => {
  it('summarizes an active category like summarizeMonth', () => {
    const d = data({
      categories: [category('a'), category('b')],
      expenses: [expense('a', '2026-12-05', 9000), expense('b', '2026-12-06', 100)],
      limits: [limit('a', '2026-10', 10000)],
    });
    expect(summarizeCategory(d, 'a', '2026-12')).toEqual(
      summarizeMonth(d, '2026-12').categories[0],
    );
  });

  it('summarizes an archived category', () => {
    const d = data({
      categories: [category('a', true)],
      expenses: [expense('a', '2026-12-05', 500), expense('a', '2026-11-30', 900)],
      limits: [limit('a', '2026-12', 1000)],
    });
    expect(summarizeCategory(d, 'a', '2026-12')).toMatchObject({
      id: 'a',
      spentCents: 500,
      limitCents: 1000,
      remainingCents: 500,
      percent: 50,
      status: 'success',
    });
  });

  it('returns nulls without limit and null for an unknown id', () => {
    expect(summarizeCategory(data({}), 'a', '2026-12')).toMatchObject({
      spentCents: 0,
      limitCents: null,
      remainingCents: null,
    });
    expect(summarizeCategory(data({}), 'zzz', '2026-12')).toBeNull();
  });
});

describe('categoryMonthExpenses', () => {
  it('keeps only that category and month, newest first', () => {
    const d = data({
      categories: [category('a'), category('b')],
      expenses: [
        expense('a', '2026-12-02', 1),
        expense('b', '2026-12-03', 2),
        expense('a', '2026-12-20', 3),
        expense('a', '2026-11-30', 4),
        expense('a', '2027-01-01', 5),
        expense('a', '2026-12-10', 6),
      ],
    });
    expect(categoryMonthExpenses(d, 'a', '2026-12').map((e) => e.amountCents)).toEqual([3, 6, 1]);
  });

  it('is empty without expenses and does not alter the data', () => {
    const d = data({ expenses: [expense('a', '2026-12-02', 1), expense('a', '2026-12-09', 2)] });
    expect(categoryMonthExpenses(d, 'x', '2026-12')).toEqual([]);
    categoryMonthExpenses(d, 'a', '2026-12');
    expect(d.expenses.map((e) => e.amountCents)).toEqual([1, 2]);
  });
});

describe('buildBudget', () => {
  function limited(spentCents: number, limitCents: number | null): CategorySummary {
    return {
      id: 'x',
      name: 'x',
      icon: 'home',
      color: 1,
      spentCents,
      limitCents,
      remainingCents: limitCents === null ? null : limitCents - spentCents,
      percent: null,
      status: null,
    };
  }

  it('is null without any limit', () => {
    expect(buildBudget([])).toBeNull();
    expect(buildBudget([limited(500, null)])).toBeNull();
  });

  it('goes negative when the limits are exceeded overall', () => {
    expect(buildBudget([limited(6000, 5000), limited(100, 500)])).toEqual({
      limitCents: 5500,
      spentCents: 6100,
      remainingCents: -600,
    });
  });

  it('counts a limit of 0', () => {
    expect(buildBudget([limited(0, 0)])).toEqual({
      limitCents: 0,
      spentCents: 0,
      remainingCents: 0,
    });
  });
});

describe('buildSegments', () => {
  function summary(id: string, spentCents: number): CategorySummary {
    return {
      id,
      name: id,
      icon: 'home',
      color: 1,
      spentCents,
      limitCents: null,
      remainingCents: null,
      percent: null,
      status: null,
    };
  }

  it('returns no segments with total 0', () => {
    expect(buildSegments([summary('a', 0)], 0)).toEqual([]);
  });

  it('skips categories without spending', () => {
    const result = buildSegments([summary('a', 100), summary('b', 0)], 100);
    expect(result.map((s) => s.id)).toEqual(['a']);
    expect(result[0].permille).toBe(1000);
  });

  it('splits proportionally and never exceeds 1000', () => {
    const result = buildSegments([summary('a', 1), summary('b', 1), summary('c', 1)], 3);
    const sum = result.reduce((acc, s) => acc + s.permille, 0);
    expect(sum).toBeLessThanOrEqual(1000);
    expect(result.map((s) => s.permille)).toEqual([333, 333, 334]);
  });

  it('leaves room when archived spending is in the total', () => {
    const result = buildSegments([summary('a', 250)], 1000);
    expect(result[0].permille).toBe(250);
  });
});
