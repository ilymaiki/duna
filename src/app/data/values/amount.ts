import type { Currency, MoneyFormat } from '../models';

const STORED_FORMAT = /^\d+\.\d{2}$/;

const INPUT_FORMAT = /^\d+([.,]\d{1,2})?$/;

const SYMBOLS: Record<Currency, string> = { EUR: '€', GBP: '£', USD: '$' };

interface MoneyStyle {
  readonly integer: Intl.NumberFormat;
  readonly decimal: string;
  readonly symbolFirst: boolean;
}

// de-DE groups every thousand («1.234»); es-ES would leave four-digit numbers ungrouped («1234» but «12.345»).
const STYLES: Record<MoneyFormat, MoneyStyle> = {
  comma: {
    integer: new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }),
    decimal: ',',
    symbolFirst: false,
  },
  plain: {
    integer: new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0, useGrouping: false }),
    decimal: ',',
    symbolFirst: false,
  },
  point: {
    integer: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }),
    decimal: '.',
    symbolFirst: true,
  },
};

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

export function formatMoney(
  cents: number,
  currency: Currency,
  format: MoneyFormat = 'comma',
): string {
  const euros = Math.floor(cents / 100);
  const rest = String(cents - euros * 100).padStart(2, '0');
  const style = STYLES[format];
  const number = `${style.integer.format(euros)}${style.decimal}${rest}`;
  return style.symbolFirst ? `${SYMBOLS[currency]}${number}` : `${number} ${SYMBOLS[currency]}`;
}
