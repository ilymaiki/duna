import { describe, expect, it } from 'vitest';
import type { Limit } from '../models';
import { isInMonth, limitFor, monthKey } from './month';

function limit(categoryId: string, month: string, amountCents: number | null): Limit {
  return { categoryId, month, amountCents };
}

describe('monthKey', () => {
  it('builds the key from the local date', () => {
    expect(monthKey(new Date(2026, 0, 31, 23, 59))).toBe('2026-01');
    expect(monthKey(new Date(2026, 11, 1))).toBe('2026-12');
  });
});

describe('limitFor', () => {
  const limits = [
    limit('a', '2026-10', 10000),
    limit('a', '2026-12', 15000),
    limit('b', '2026-09', 500),
  ];

  it('inherits the latest earlier limit', () => {
    expect(limitFor(limits, 'a', '2026-11')).toBe(10000);
  });

  it('prefers the entry of the same month', () => {
    expect(limitFor(limits, 'a', '2026-12')).toBe(15000);
  });

  it('ignores later months', () => {
    expect(limitFor(limits, 'a', '2026-09')).toBeNull();
  });

  it('stops inheritance at a null entry and reopens it with a later amount', () => {
    const chain = [
      limit('a', '2026-09', 10000),
      limit('a', '2026-10', null),
      limit('a', '2026-12', 20000),
    ];
    expect(limitFor(chain, 'a', '2026-09')).toBe(10000);
    expect(limitFor(chain, 'a', '2026-10')).toBeNull();
    expect(limitFor(chain, 'a', '2026-11')).toBeNull();
    expect(limitFor(chain, 'a', '2026-12')).toBe(20000);
    expect(limitFor(chain, 'a', '2027-02')).toBe(20000);
  });

  it('returns null without limit', () => {
    expect(limitFor(limits, 'c', '2026-12')).toBeNull();
  });
});

describe('monthKey with a start day', () => {
  it('keeps the previous month until the start day', () => {
    expect(monthKey(new Date(2026, 0, 24), 25)).toBe('2025-12');
    expect(monthKey(new Date(2026, 0, 25), 25)).toBe('2026-01');
    expect(monthKey(new Date(2026, 11, 31), 25)).toBe('2026-12');
  });

  it('is the natural month with start day 1', () => {
    expect(monthKey(new Date(2026, 0, 1), 1)).toBe('2026-01');
  });
});

describe('isInMonth', () => {
  it('uses the natural month by default', () => {
    expect(isInMonth('2026-12-01', '2026-12')).toBe(true);
    expect(isInMonth('2026-12-31', '2026-12')).toBe(true);
    expect(isInMonth('2027-01-01', '2026-12')).toBe(false);
  });

  it('runs from the start day to the day before the next one', () => {
    expect(isInMonth('2026-12-24', '2026-12', 25)).toBe(false);
    expect(isInMonth('2026-12-25', '2026-12', 25)).toBe(true);
    expect(isInMonth('2027-01-24', '2026-12', 25)).toBe(true);
    expect(isInMonth('2027-01-25', '2026-12', 25)).toBe(false);
  });

  it('crosses the year', () => {
    expect(isInMonth('2027-01-10', '2026-12', 15)).toBe(true);
    expect(isInMonth('2027-01-15', '2026-12', 15)).toBe(false);
  });
});
