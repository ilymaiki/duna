import { describe, expect, it } from 'vitest';
import { longDateLabel } from './long-date-label';

describe('longDateLabel', () => {
  it('writes weekday, day, month and year in Spanish', () => {
    expect(longDateLabel('2026-12-14')).toBe('lunes, 14 de diciembre de 2026');
    expect(longDateLabel('2026-01-01')).toBe('jueves, 1 de enero de 2026');
  });

  it('handles a leap day', () => {
    expect(longDateLabel('2028-02-29')).toBe('martes, 29 de febrero de 2028');
  });
});
