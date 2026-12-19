import { isoDate, todayLabel } from './today-label';

describe('todayLabel', () => {
  it('formats weekday, day and month in Spanish with a capital letter', () => {
    expect(todayLabel(new Date(2026, 11, 19))).toBe('Sábado, 19 de diciembre');
  });

  it('works on the first and last day of the year', () => {
    expect(todayLabel(new Date(2027, 0, 1))).toBe('Viernes, 1 de enero');
    expect(todayLabel(new Date(2026, 11, 31))).toBe('Jueves, 31 de diciembre');
  });

  it('works on 29 February of a leap year', () => {
    expect(todayLabel(new Date(2028, 1, 29))).toBe('Martes, 29 de febrero');
  });
});

describe('isoDate', () => {
  it('pads month and day with zeros', () => {
    expect(isoDate(new Date(2027, 0, 5))).toBe('2027-01-05');
    expect(isoDate(new Date(2026, 11, 19))).toBe('2026-12-19');
  });
});
