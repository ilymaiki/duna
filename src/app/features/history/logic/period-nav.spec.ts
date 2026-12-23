import type { Expense } from '../../../data/models';
import { currentPeriod, oldestPeriod, periodDates, periodTitle, shiftPeriod } from './period-nav';

function expense(date: string): Expense {
  return { id: date, categoryId: 'food', title: 't', amountCents: 100, date };
}

const today = new Date(2026, 11, 21);

describe('currentPeriod', () => {
  it('gives the week, month and year of today', () => {
    expect(currentPeriod('week', today, 1)).toBe('2026-12-21');
    expect(currentPeriod('month', today, 1)).toBe('2026-12');
    expect(currentPeriod('year', today, 1)).toBe('2026');
  });

  it('names the month and year by their start day', () => {
    const early = new Date(2027, 0, 10);
    expect(currentPeriod('month', early, 25)).toBe('2026-12');
    expect(currentPeriod('year', early, 25)).toBe('2026');
    expect(currentPeriod('week', early, 25)).toBe('2027-01-04');
  });
});

describe('shiftPeriod', () => {
  it('moves weeks across month and year boundaries', () => {
    expect(shiftPeriod('week', '2026-12-28', 1)).toBe('2027-01-04');
    expect(shiftPeriod('week', '2027-01-04', -1)).toBe('2026-12-28');
    expect(shiftPeriod('week', '2026-12-21', -1)).toBe('2026-12-14');
  });

  it('moves months across years', () => {
    expect(shiftPeriod('month', '2026-12', 1)).toBe('2027-01');
    expect(shiftPeriod('month', '2026-01', -1)).toBe('2025-12');
  });

  it('moves years', () => {
    expect(shiftPeriod('year', '2026', 1)).toBe('2027');
    expect(shiftPeriod('year', '2026', -1)).toBe('2025');
  });
});

describe('oldestPeriod', () => {
  it('is the current period without expenses', () => {
    expect(oldestPeriod('week', [], 1, today)).toBe('2026-12-21');
    expect(oldestPeriod('month', [], 1, today)).toBe('2026-12');
    expect(oldestPeriod('year', [], 1, today)).toBe('2026');
  });

  it('is the period of the oldest expense', () => {
    const expenses = [expense('2026-12-10'), expense('2026-03-05'), expense('2026-11-30')];
    expect(oldestPeriod('week', expenses, 1, today)).toBe('2026-03-02');
    expect(oldestPeriod('month', expenses, 1, today)).toBe('2026-03');
    expect(oldestPeriod('year', expenses, 1, today)).toBe('2026');
  });

  it('uses the start day for months and years', () => {
    const expenses = [expense('2026-01-10'), expense('2026-12-01')];
    expect(oldestPeriod('month', expenses, 25, today)).toBe('2025-12');
    expect(oldestPeriod('year', expenses, 25, today)).toBe('2025');
  });

  it('never goes past the current period', () => {
    expect(oldestPeriod('month', [expense('2027-05-01')], 1, today)).toBe('2026-12');
  });
});

describe('periodDates', () => {
  it('runs a week from Monday to Sunday', () => {
    expect(periodDates('week', '2026-12-14', 1)).toEqual({
      start: '2026-12-14',
      end: '2026-12-20',
    });
    expect(periodDates('week', '2026-12-28', 1)).toEqual({
      start: '2026-12-28',
      end: '2027-01-03',
    });
  });

  it('runs a month by the start day', () => {
    expect(periodDates('month', '2026-12', 1)).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    expect(periodDates('month', '2026-01', 25)).toEqual({ start: '2026-01-25', end: '2026-02-24' });
  });

  it('runs a year from its first month start to its last month end', () => {
    expect(periodDates('year', '2026', 1)).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    expect(periodDates('year', '2026', 25)).toEqual({ start: '2026-01-25', end: '2027-01-24' });
  });
});

describe('periodTitle', () => {
  it('titles a week inside one month', () => {
    expect(periodTitle('week', '2026-12-14', 1)).toBe('14 – 20 dic 2026');
  });

  it('titles a week across months', () => {
    expect(periodTitle('week', '2026-11-30', 1)).toBe('30 nov – 6 dic 2026');
  });

  it('titles a week across years', () => {
    expect(periodTitle('week', '2026-12-28', 1)).toBe('28 dic 2026 – 3 ene 2027');
  });

  it('titles months and years', () => {
    expect(periodTitle('month', '2026-12', 1)).toBe('Diciembre 2026');
    expect(periodTitle('year', '2026', 1)).toBe('2026');
  });
});
