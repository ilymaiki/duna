import {
  addDays,
  dateFromIso,
  dateParts,
  daysInMonth,
  firstWeekdayIndex,
  isoDate,
  isValidIsoDate,
  shiftMonth,
  weekdayIndex,
} from './date';

describe('isoDate', () => {
  it('pads month and day with zeros', () => {
    expect(isoDate(new Date(2027, 0, 5))).toBe('2027-01-05');
    expect(isoDate(new Date(2026, 11, 19))).toBe('2026-12-19');
  });
});

describe('dateParts', () => {
  it('reads year, month and day as numbers', () => {
    expect(dateParts('2027-01-05')).toEqual([2027, 1, 5]);
  });
});

describe('dateFromIso', () => {
  it('builds the local day at midnight', () => {
    expect(dateFromIso('2024-02-29')).toEqual(new Date(2024, 1, 29));
  });

  it('keeps years below 100', () => {
    expect(dateFromIso('0050-03-01').getFullYear()).toBe(50);
  });

  it('rolls an impossible day over to the next month', () => {
    expect(isoDate(dateFromIso('2026-02-29'))).toBe('2026-03-01');
  });
});

describe('weekdayIndex', () => {
  it('goes from Monday as 0 to Sunday as 6', () => {
    expect(weekdayIndex(new Date(2026, 11, 21))).toBe(0);
    expect(weekdayIndex(new Date(2026, 11, 25))).toBe(4);
    expect(weekdayIndex(new Date(2026, 11, 27, 23, 59))).toBe(6);
  });
});

describe('isValidIsoDate', () => {
  it('accepts real dates', () => {
    expect(isValidIsoDate('2026-12-19')).toBe(true);
    expect(isValidIsoDate('2024-02-29')).toBe(true);
  });

  it('rejects 29 February of a non-leap year', () => {
    expect(isValidIsoDate('2026-02-29')).toBe(false);
  });

  it('rejects impossible days and months', () => {
    expect(isValidIsoDate('2026-02-30')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('2026-00-10')).toBe(false);
    expect(isValidIsoDate('2026-04-31')).toBe(false);
    expect(isValidIsoDate('2026-01-00')).toBe(false);
  });

  it('rejects wrong formats', () => {
    expect(isValidIsoDate('')).toBe(false);
    expect(isValidIsoDate('2026-1-01')).toBe(false);
    expect(isValidIsoDate('26-01-01')).toBe(false);
    expect(isValidIsoDate('2026-01-01x')).toBe(false);
    expect(isValidIsoDate('abcd-ef-gh')).toBe(false);
  });
});

describe('addDays', () => {
  it('goes back across a month change', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('goes back across a year change', () => {
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });

  it('goes forward across a year change', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('handles leap years', () => {
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
  });

  it('returns the same date with zero days', () => {
    expect(addDays('2026-06-15', 0)).toBe('2026-06-15');
  });
});

describe('daysInMonth', () => {
  it('returns 28, 29, 30 and 31 days', () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 12)).toBe(31);
  });
});

describe('firstWeekdayIndex', () => {
  it('counts from Monday as 0', () => {
    expect(firstWeekdayIndex(2026, 12)).toBe(1);
    expect(firstWeekdayIndex(2026, 6)).toBe(0);
    expect(firstWeekdayIndex(2026, 3)).toBe(6);
  });
});

describe('shiftMonth', () => {
  it('moves across year changes', () => {
    expect(shiftMonth(2026, 12, 1)).toEqual([2027, 1]);
    expect(shiftMonth(2026, 1, -1)).toEqual([2025, 12]);
    expect(shiftMonth(2026, 5, 0)).toEqual([2026, 5]);
    expect(shiftMonth(2026, 5, -17)).toEqual([2024, 12]);
  });
});
