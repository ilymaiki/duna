import { describe, expect, it } from 'vitest';
import type { CategorySummary } from '../../../../data/categories/month-summary';
import { buildSegments } from './month-card-segments';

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
