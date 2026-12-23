import { describe, expect, it } from 'vitest';
import type { Limit } from '../models';
import { limitFor, limitPercent, limitStatus, setLimitForMonth } from './limits';

function limit(categoryId: string, month: string, amountCents: number | null): Limit {
  return { categoryId, month, amountCents };
}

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

describe('setLimitForMonth', () => {
  const limits: Limit[] = [
    { categoryId: 'a', month: '2026-10', amountCents: 5000 },
    { categoryId: 'b', month: '2026-12', amountCents: 1000 },
  ];

  it('returns the same list when the inherited limit already matches', () => {
    expect(setLimitForMonth(limits, 'a', '2026-12', 5000)).toBe(limits);
  });

  it('returns the same list when there is no limit and none is set', () => {
    expect(setLimitForMonth(limits, 'c', '2026-12', null)).toBe(limits);
  });

  it('adds an entry when the month has none', () => {
    const result = setLimitForMonth(limits, 'a', '2026-12', 7000);
    expect(result).toEqual([...limits, { categoryId: 'a', month: '2026-12', amountCents: 7000 }]);
    expect(limits).toHaveLength(2);
  });

  it('replaces the entry of that category and month', () => {
    const result = setLimitForMonth(limits, 'b', '2026-12', 2000);
    expect(result).toEqual([limits[0], { categoryId: 'b', month: '2026-12', amountCents: 2000 }]);
  });

  it('writes null to remove an inherited limit', () => {
    const result = setLimitForMonth(limits, 'a', '2026-12', null);
    expect(result).toEqual([...limits, { categoryId: 'a', month: '2026-12', amountCents: null }]);
  });

  it('replaces the entry of the month with null', () => {
    const result = setLimitForMonth(limits, 'b', '2026-12', null);
    expect(result[1]).toEqual({ categoryId: 'b', month: '2026-12', amountCents: null });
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
