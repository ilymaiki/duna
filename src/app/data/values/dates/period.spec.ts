import { describe, expect, it } from 'vitest';
import { isoDate } from './date';
import { isInMonth, monthKey } from './month';
import {
  compareMonthKeys,
  isValidMonthKey,
  isValidWeekKey,
  isValidYearKey,
  monthDays,
  monthRange,
  shiftMonthKey,
  weekDays,
  weekStart,
  yearMonths,
} from './period';

describe('weekStart', () => {
  it('returns the Monday of the week', () => {
    expect(weekStart('2026-12-21')).toBe('2026-12-21');
    expect(weekStart('2026-12-23')).toBe('2026-12-21');
    expect(weekStart('2026-12-27')).toBe('2026-12-21');
  });

  it('crosses the year', () => {
    expect(weekStart('2026-01-01')).toBe('2025-12-29');
    expect(weekStart('2026-01-04')).toBe('2025-12-29');
    expect(weekStart('2026-01-05')).toBe('2026-01-05');
  });
});

describe('weekDays', () => {
  it('lists Monday to Sunday across the year', () => {
    expect(weekDays('2025-12-29')).toEqual([
      '2025-12-29',
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      '2026-01-04',
    ]);
  });

  it('crosses a leap day', () => {
    expect(weekDays('2024-02-26')[3]).toBe('2024-02-29');
    expect(weekDays('2024-02-26')[4]).toBe('2024-03-01');
  });
});

describe('isValidWeekKey', () => {
  it('accepts only real Mondays', () => {
    expect(isValidWeekKey('2025-12-29')).toBe(true);
    expect(isValidWeekKey('2025-12-30')).toBe(false);
    expect(isValidWeekKey('2026-02-30')).toBe(false);
    expect(isValidWeekKey('nope')).toBe(false);
  });
});

describe('monthRange', () => {
  it('is the natural month with start day 1', () => {
    expect(monthRange('2026-12', 1)).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    expect(monthRange('2026-02', 1)).toEqual({ start: '2026-02-01', end: '2026-02-28' });
  });

  it('handles leap years', () => {
    expect(monthRange('2024-02', 1).end).toBe('2024-02-29');
    expect(monthRange('2024-02', 25)).toEqual({ start: '2024-02-25', end: '2024-03-24' });
    expect(monthRange('2024-01', 25).end).toBe('2024-02-24');
  });

  it('runs from the start day to the day before the next one, crossing the year', () => {
    expect(monthRange('2026-12', 25)).toEqual({ start: '2026-12-25', end: '2027-01-24' });
    expect(monthRange('2026-01', 25)).toEqual({ start: '2026-01-25', end: '2026-02-24' });
  });

  it('agrees with isInMonth and monthKey at the edges', () => {
    for (const startDay of [1, 15, 25, 28]) {
      for (const month of ['2024-02', '2026-01', '2026-12']) {
        const { start, end } = monthRange(month, startDay);
        expect(isInMonth(start, month, startDay)).toBe(true);
        expect(isInMonth(end, month, startDay)).toBe(true);
        const before = new Date(
          Number(start.slice(0, 4)),
          Number(start.slice(5, 7)) - 1,
          Number(start.slice(8)) - 1,
        );
        const after = new Date(
          Number(end.slice(0, 4)),
          Number(end.slice(5, 7)) - 1,
          Number(end.slice(8)) + 1,
        );
        expect(isInMonth(isoDate(before), month, startDay)).toBe(false);
        expect(isInMonth(isoDate(after), month, startDay)).toBe(false);
        const [sy, sm, sd] = start.split('-').map(Number);
        const [ey, em, ed] = end.split('-').map(Number);
        expect(monthKey(new Date(sy, sm - 1, sd), startDay)).toBe(month);
        expect(monthKey(new Date(ey, em - 1, ed), startDay)).toBe(month);
      }
    }
  });
});

describe('monthDays', () => {
  it('lists every day in order', () => {
    const days = monthDays('2024-02', 1);
    expect(days).toHaveLength(29);
    expect(days[0]).toBe('2024-02-01');
    expect(days[28]).toBe('2024-02-29');
  });

  it('follows the start day', () => {
    const days = monthDays('2026-12', 25);
    expect(days).toHaveLength(31);
    expect(days[0]).toBe('2026-12-25');
    expect(days[7]).toBe('2027-01-01');
    expect(days[30]).toBe('2027-01-24');
  });
});

describe('month keys', () => {
  it('shifts across years', () => {
    expect(shiftMonthKey('2026-01', -1)).toBe('2025-12');
    expect(shiftMonthKey('2026-12', 1)).toBe('2027-01');
    expect(shiftMonthKey('2026-03', 12)).toBe('2027-03');
    expect(shiftMonthKey('2026-03', 0)).toBe('2026-03');
  });

  it('lists the months of a year', () => {
    const months = yearMonths(2026);
    expect(months).toHaveLength(12);
    expect(months[0]).toBe('2026-01');
    expect(months[11]).toBe('2026-12');
  });

  it('validates month and year keys', () => {
    expect(isValidMonthKey('2026-12')).toBe(true);
    expect(isValidMonthKey('2026-13')).toBe(false);
    expect(isValidMonthKey('2026-00')).toBe(false);
    expect(isValidMonthKey('2026-1')).toBe(false);
    expect(isValidYearKey('2026')).toBe(true);
    expect(isValidYearKey('26')).toBe(false);
    expect(isValidYearKey('2026-01')).toBe(false);
  });

  it('compares month keys', () => {
    expect(compareMonthKeys('2025-12', '2026-01')).toBeLessThan(0);
    expect(compareMonthKeys('2026-01', '2026-01')).toBe(0);
    expect(compareMonthKeys('2026-02', '2026-01')).toBeGreaterThan(0);
  });
});
