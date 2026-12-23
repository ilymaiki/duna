import { hasMoreMonths, INITIAL_MONTHS, nextMonthCount } from './month-chunks';

describe('month chunks', () => {
  it('starts with two months', () => {
    expect(INITIAL_MONTHS).toBe(2);
  });

  it('adds two months at a time', () => {
    expect(nextMonthCount(2, 7)).toBe(4);
    expect(nextMonthCount(4, 7)).toBe(6);
  });

  it('never goes past the total', () => {
    expect(nextMonthCount(6, 7)).toBe(7);
    expect(nextMonthCount(7, 7)).toBe(7);
    expect(nextMonthCount(2, 0)).toBe(0);
  });

  it('has more months only while some are hidden', () => {
    expect(hasMoreMonths(2, 3)).toBe(true);
    expect(hasMoreMonths(3, 3)).toBe(false);
    expect(hasMoreMonths(2, 1)).toBe(false);
    expect(hasMoreMonths(2, 0)).toBe(false);
  });
});
