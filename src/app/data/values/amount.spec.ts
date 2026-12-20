import { describe, expect, it } from 'vitest';
import {
  formatAmountInput,
  formatMoney,
  formatStoredAmount,
  parseAmount,
  parseAmountInput,
} from './amount';

describe('parseAmount', () => {
  it('parses valid amounts into cents', () => {
    expect(parseAmount('30.50')).toBe(3050);
    expect(parseAmount('0.00')).toBe(0);
    expect(parseAmount('0.05')).toBe(5);
    expect(parseAmount('1000000.99')).toBe(100000099);
  });

  it.each(['30.5', '30', '30,50', '-1.00', ' 1.00', ''])('rejects %j', (text) => {
    expect(parseAmount(text)).toBeNull();
  });

  it('round-trips with formatStoredAmount', () => {
    for (const cents of [0, 5, 99, 100, 3050, 123456, 100000099]) {
      expect(parseAmount(formatStoredAmount(cents))).toBe(cents);
    }
    expect(formatStoredAmount(3050)).toBe('30.50');
    expect(formatStoredAmount(5)).toBe('0.05');
  });
});

describe('parseAmountInput', () => {
  it.each([
    ['100', 10000],
    ['100,5', 10050],
    ['100.50', 10050],
    ['0', 0],
    ['0,05', 5],
    ['  30,5  ', 3050],
    ['007', 700],
  ])('parses %j', (text, cents) => {
    expect(parseAmountInput(text)).toBe(cents);
  });

  it.each(['', '   ', ',5', '1,', '1,234', '-1', '1,2,3', 'abc', '1 000', '1e3'])(
    'rejects %j',
    (text) => {
      expect(parseAmountInput(text)).toBeNull();
    },
  );

  it('rejects amounts above the safe integer limit', () => {
    expect(parseAmountInput('99999999999999999999')).toBeNull();
    expect(parseAmountInput('90071992547409,92')).toBeNull();
    expect(parseAmountInput('90071992547409,91')).toBe(Number.MAX_SAFE_INTEGER);
  });
});

describe('formatAmountInput', () => {
  it('formats cents with a comma', () => {
    expect(formatAmountInput(3050)).toBe('30,50');
    expect(formatAmountInput(10000)).toBe('100,00');
    expect(formatAmountInput(5)).toBe('0,05');
    expect(formatAmountInput(0)).toBe('0,00');
  });

  it('round-trips with parseAmountInput', () => {
    for (const cents of [0, 5, 99, 100, 3050, 123456]) {
      expect(parseAmountInput(formatAmountInput(cents))).toBe(cents);
    }
  });
});

describe('formatMoney', () => {
  it('formats the three currencies', () => {
    expect(formatMoney(3050, 'EUR')).toBe('30,50 €');
    expect(formatMoney(3050, 'GBP')).toBe('30,50 £');
    expect(formatMoney(3050, 'USD')).toBe('30,50 $');
  });

  it('formats zero', () => {
    expect(formatMoney(0, 'EUR')).toBe('0,00 €');
  });

  it('groups every thousand with a point', () => {
    expect(formatMoney(123400, 'EUR')).toBe('1.234,00 €');
    expect(formatMoney(1234500, 'EUR')).toBe('12.345,00 €');
  });

  it('formats the other styles', () => {
    expect(formatMoney(3050, 'USD', 'point')).toBe('$30.50');
    expect(formatMoney(1234500, 'GBP', 'point')).toBe('£12,345.00');
    expect(formatMoney(123400, 'EUR', 'plain')).toBe('1234,00 €');
    expect(formatMoney(1234500, 'EUR', 'plain')).toBe('12345,00 €');
  });
});
