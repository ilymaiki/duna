import { shortDateLabel } from './short-date-label';

describe('shortDateLabel', () => {
  it('writes day, short month and year', () => {
    expect(shortDateLabel('2026-12-20')).toBe('20 dic 2026');
    expect(shortDateLabel('2027-01-05')).toBe('5 ene 2027');
  });
});
