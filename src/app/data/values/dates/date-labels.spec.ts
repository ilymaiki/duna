import { describe, expect, it } from 'vitest';
import {
  capitalizedMonthYearLabel,
  capitalizedWeekdayDayMonthLabel,
  dayMonthLabel,
  dayShortMonthLabel,
  dayShortMonthYearLabel,
  monthYearLabel,
  relativeDayLabel,
  weekdayDayMonthYearLabel,
} from './date-labels';

describe('monthYearLabel', () => {
  it('writes the month in lowercase and the year', () => {
    expect(monthYearLabel(2026, 1)).toBe('enero 2026');
    expect(monthYearLabel(2026, 9)).toBe('septiembre 2026');
    expect(monthYearLabel(2026, 12)).toBe('diciembre 2026');
  });
});

describe('capitalizedMonthYearLabel', () => {
  it('titles January and December', () => {
    expect(capitalizedMonthYearLabel('2026-01')).toBe('Enero 2026');
    expect(capitalizedMonthYearLabel('2026-12')).toBe('Diciembre 2026');
  });
});

describe('dayShortMonthLabel', () => {
  it('writes day and short month', () => {
    expect(dayShortMonthLabel('2026-09-05')).toBe('5 sep');
    expect(dayShortMonthLabel('2026-12-31')).toBe('31 dic');
  });
});

describe('dayShortMonthYearLabel', () => {
  it('writes day, short month and year', () => {
    expect(dayShortMonthYearLabel('2026-12-20')).toBe('20 dic 2026');
    expect(dayShortMonthYearLabel('2027-01-05')).toBe('5 ene 2027');
  });
});

describe('dayMonthLabel', () => {
  it('writes day and month in Spanish', () => {
    expect(dayMonthLabel('2026-12-05')).toBe('5 de diciembre');
    expect(dayMonthLabel('2026-01-31')).toBe('31 de enero');
  });

  it('handles the end of February', () => {
    expect(dayMonthLabel('2028-02-29')).toBe('29 de febrero');
  });
});

describe('weekdayDayMonthYearLabel', () => {
  it('writes weekday, day, month and year in Spanish', () => {
    expect(weekdayDayMonthYearLabel('2026-12-14')).toBe('lunes, 14 de diciembre de 2026');
    expect(weekdayDayMonthYearLabel('2026-01-01')).toBe('jueves, 1 de enero de 2026');
  });

  it('handles a leap day', () => {
    expect(weekdayDayMonthYearLabel('2028-02-29')).toBe('martes, 29 de febrero de 2028');
  });

  it('reads the years 0 to 99 as 1900 to 1999', () => {
    expect(weekdayDayMonthYearLabel('0026-01-05')).toBe('martes, 5 de enero de 1926');
  });
});

describe('capitalizedWeekdayDayMonthLabel', () => {
  it('formats weekday, day and month in Spanish with a capital letter', () => {
    expect(capitalizedWeekdayDayMonthLabel(new Date(2026, 11, 19))).toBe('Sábado, 19 de diciembre');
  });

  it('works on the first and last day of the year', () => {
    expect(capitalizedWeekdayDayMonthLabel(new Date(2027, 0, 1))).toBe('Viernes, 1 de enero');
    expect(capitalizedWeekdayDayMonthLabel(new Date(2026, 11, 31))).toBe('Jueves, 31 de diciembre');
  });

  it('works on 29 February of a leap year', () => {
    expect(capitalizedWeekdayDayMonthLabel(new Date(2028, 1, 29))).toBe('Martes, 29 de febrero');
  });
});

describe('relativeDayLabel', () => {
  const today = '2026-12-21';

  it('says Hoy for today', () => {
    expect(relativeDayLabel('2026-12-21', today)).toBe('Hoy');
  });

  it('says Ayer for yesterday, also across months', () => {
    expect(relativeDayLabel('2026-12-20', today)).toBe('Ayer');
    expect(relativeDayLabel('2026-12-31', '2027-01-01')).toBe('Ayer');
  });

  it('uses weekday, day and month in lowercase without dots', () => {
    expect(relativeDayLabel('2026-12-14', today)).toBe('lun 14 dic');
    expect(relativeDayLabel('2026-09-05', today)).toBe('sáb 5 sep');
  });

  it('adds the year when it is not the current one', () => {
    expect(relativeDayLabel('2025-12-14', today)).toBe('dom 14 dic 2025');
  });
});
