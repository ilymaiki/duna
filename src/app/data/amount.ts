import type { Currency } from './models';

const STORED_FORMAT = /^\d+\.\d{2}$/;

const SYMBOLS: Record<Currency, string> = { EUR: '€', GBP: '£', USD: '$' };

const integerFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });

export function parseAmount(text: string): number | null {
  if (!STORED_FORMAT.test(text)) {
    return null;
  }
  const [integerPart, decimalPart] = text.split('.');
  const cents = Number(integerPart) * 100 + Number(decimalPart);
  return Number.isSafeInteger(cents) ? cents : null;
}

export function formatStoredAmount(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents - euros * 100;
  return `${euros}.${String(rest).padStart(2, '0')}`;
}

export function formatMoney(cents: number, currency: Currency): string {
  const euros = Math.floor(cents / 100);
  const rest = cents - euros * 100;
  return `${integerFormatter.format(euros)},${String(rest).padStart(2, '0')} ${SYMBOLS[currency]}`;
}
