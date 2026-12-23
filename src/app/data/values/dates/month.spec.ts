import { describe, expect, it } from 'vitest';
import { isInMonth, monthKey, monthKeyFor, monthStartDate } from './month';

describe('monthKey', () => {
  it('builds the key from the local date', () => {
    expect(monthKey(new Date(2026, 0, 31, 23, 59))).toBe('2026-01');
    expect(monthKey(new Date(2026, 11, 1))).toBe('2026-12');
  });
});

describe('monthKeyFor', () => {
  it('pads the month with a zero', () => {
    expect(monthKeyFor(2026, 1)).toBe('2026-01');
    expect(monthKeyFor(2026, 12)).toBe('2026-12');
  });
});

describe('monthStartDate', () => {
  it('pads month and start day with zeros', () => {
    expect(monthStartDate(2026, 1, 1)).toBe('2026-01-01');
    expect(monthStartDate(2026, 12, 25)).toBe('2026-12-25');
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
