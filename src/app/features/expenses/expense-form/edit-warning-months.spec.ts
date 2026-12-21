import { editWarningMonths } from './edit-warning-months';

describe('editWarningMonths', () => {
  it('is empty when both dates are in the current month', () => {
    expect(editWarningMonths('2026-12-03', '2026-12-20', '2026-12-21')).toEqual([]);
  });

  it('returns the past month of the original date', () => {
    expect(editWarningMonths('2026-11-03', '2026-12-20', '2026-12-21')).toEqual(['2026-11']);
  });

  it('returns the past month of the new date', () => {
    expect(editWarningMonths('2026-12-03', '2026-10-20', '2026-12-21')).toEqual(['2026-10']);
  });

  it('returns two months sorted, whatever the order', () => {
    expect(editWarningMonths('2026-11-03', '2026-09-20', '2026-12-21')).toEqual([
      '2026-09',
      '2026-11',
    ]);
  });

  it('has no duplicates when both dates share a past month', () => {
    expect(editWarningMonths('2026-11-03', '2026-11-28', '2026-12-21')).toEqual(['2026-11']);
  });

  it('crosses the year', () => {
    expect(editWarningMonths('2025-12-31', '2026-01-02', '2026-02-10')).toEqual([
      '2025-12',
      '2026-01',
    ]);
  });

  it('uses the month start day', () => {
    // With start day 25, 24 Dec is still November's month and 25 Dec is December's (the current one).
    expect(editWarningMonths('2026-12-24', '2026-12-25', '2026-12-26', 25)).toEqual(['2026-11']);
    expect(editWarningMonths('2026-12-25', '2026-12-30', '2026-12-26', 25)).toEqual([]);
  });
});
