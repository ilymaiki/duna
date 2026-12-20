import type { Currency } from './models';

const STORED_FORMAT = /^\d+\.\d{2}$/;

const INPUT_FORMAT = /^\d+([.,]\d{1,2})?$/;

const SYMBOLS: Record<Currency, string> = { EUR: '€', GBP: '£', USD: '$' };

const integerFormatter = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });

export function currencySymbol(currency: Currency): string {
  return SYMBOLS[currency];
}

export function parseAmount(text: string): number | null {
  if (!STORED_FORMAT.test(text)) {
    return null;
  }
  const [integerPart, decimalPart] = text.split('.');
  const cents = Number(integerPart) * 100 + Number(decimalPart);
  return Number.isSafeInteger(cents) ? cents : null;
}

export function parseAmountInput(text: string): number | null {
  const trimmed = text.trim();
  if (!INPUT_FORMAT.test(trimmed)) {
    return null;
  }
  const [integerPart, decimalPart = ''] = trimmed.split(/[.,]/);
  const cents = Number(integerPart) * 100 + Number(decimalPart.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function formatAmountInput(cents: number): string {
  return formatStoredAmount(cents).replace('.', ',');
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
