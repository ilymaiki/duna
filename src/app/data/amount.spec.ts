import { describe, expect, it } from 'vitest';
import { formatMoney, formatStoredAmount, parseAmount } from './amount';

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

describe('formatMoney', () => {
  it('formats the three currencies', () => {
    expect(formatMoney(3050, 'EUR')).toBe('30,50 €');
    expect(formatMoney(3050, 'GBP')).toBe('30,50 £');
    expect(formatMoney(3050, 'USD')).toBe('30,50 $');
  });

  it('formats zero', () => {
    expect(formatMoney(0, 'EUR')).toBe('0,00 €');
  });

  it('groups thousands as Intl does for es-ES', () => {
    expect(formatMoney(123400, 'EUR')).toBe('1234,00 €');
    expect(formatMoney(1234500, 'EUR')).toBe('12.345,00 €');
  });
});
