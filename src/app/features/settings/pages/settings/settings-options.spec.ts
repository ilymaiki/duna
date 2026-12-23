import { MAX_MONTH_START_DAY } from '../../../../data/models';
import {
  buildMoneyFormatOptions,
  buildMonthStartOptions,
  buildSelectTexts,
  CURRENCY_OPTIONS,
  MONTH_START_OTHER,
  parseMonthStartDay,
  THEME_OPTIONS,
} from './settings-options';

describe('buildMoneyFormatOptions', () => {
  it('shows the same example amount in each format with the chosen currency', () => {
    const options = buildMoneyFormatOptions('GBP');

    expect(options.map((o) => o.value)).toEqual(['comma', 'plain', 'point']);
    expect(options.every((o) => o.label.includes('£'))).toBe(true);
    expect(new Set(options.map((o) => o.label)).size).toBe(3);
  });
});

describe('buildMonthStartOptions', () => {
  const values = (saved: number) => buildMonthStartOptions(saved).map((o) => o.value);

  it('offers the preset days and the other option', () => {
    expect(values(1)).toEqual(['1', '5', '15', '25', MONTH_START_OTHER]);
  });

  it('adds a saved day that is not a preset, in order', () => {
    expect(values(10)).toEqual(['1', '5', '10', '15', '25', MONTH_START_OTHER]);
  });
});

describe('parseMonthStartDay', () => {
  it('accepts whole days in range, ignoring spaces', () => {
    expect(parseMonthStartDay('1')).toBe(1);
    expect(parseMonthStartDay(' 12 ')).toBe(12);
    expect(parseMonthStartDay(String(MAX_MONTH_START_DAY))).toBe(MAX_MONTH_START_DAY);
  });

  it('rejects empty, decimal, non numeric and out of range texts', () => {
    for (const text of ['', '  ', '0', '-1', '2.5', 'abc', String(MAX_MONTH_START_DAY + 1)]) {
      expect(parseMonthStartDay(text)).toBeNull();
    }
  });
});

describe('buildSelectTexts', () => {
  it('lists every currency, theme and money format text', () => {
    const money = buildMoneyFormatOptions('EUR');

    expect(buildSelectTexts(money)).toEqual(
      [...CURRENCY_OPTIONS, ...THEME_OPTIONS, ...money].map((o) => o.short ?? o.label),
    );
  });
});
