import { describe, expect, it } from 'vitest';
import { expenseDateLabel } from './expense-date';

describe('expenseDateLabel', () => {
  it('writes day and month in Spanish', () => {
    expect(expenseDateLabel('2026-12-05')).toBe('5 de diciembre');
    expect(expenseDateLabel('2026-01-31')).toBe('31 de enero');
  });

  it('handles the end of February', () => {
    expect(expenseDateLabel('2028-02-29')).toBe('29 de febrero');
  });
});
