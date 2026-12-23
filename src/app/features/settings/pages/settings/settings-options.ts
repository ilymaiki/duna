import { MAX_MONTH_START_DAY, MONEY_FORMATS, type Currency } from '../../../../data/models';
import { currencySymbol, formatMoney } from '../../../../data/values/money/amount';
import type { SelectOption } from '../../../../shared/select/select';

const CURRENCY_NAMES: Record<Currency, string> = {
  EUR: 'Euro',
  USD: 'Dólar',
  GBP: 'Libra',
};

const MONEY_EXAMPLE_CENTS = 123456;

const MONTH_START_PRESETS: readonly number[] = [1, 5, 15, 25];

export const MONTH_START_OTHER = 'other';

export const CURRENCY_OPTIONS: readonly SelectOption[] = (
  Object.keys(CURRENCY_NAMES) as Currency[]
).map((currency) => ({
  value: currency,
  label: `${CURRENCY_NAMES[currency]} (${currencySymbol(currency)})`,
}));

export const THEME_OPTIONS: readonly SelectOption[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Sistema' },
];

export function buildMoneyFormatOptions(currency: Currency): SelectOption[] {
  return MONEY_FORMATS.map((format) => ({
    value: format,
    label: formatMoney(MONEY_EXAMPLE_CENTS, currency, format),
  }));
}

export function buildMonthStartOptions(saved: number): SelectOption[] {
  const days = [...new Set([...MONTH_START_PRESETS, saved])].sort((a, b) => a - b);
  return [
    ...days.map((day) => ({ value: String(day), label: `Día ${day}` })),
    { value: MONTH_START_OTHER, label: 'Otro…' },
  ];
}

export function parseMonthStartDay(text: string): number | null {
  const trimmed = text.trim();
  const day = Number(trimmed);
  return trimmed !== '' && Number.isInteger(day) && day >= 1 && day <= MAX_MONTH_START_DAY
    ? day
    : null;
}

export function buildSelectTexts(moneyFormatOptions: readonly SelectOption[]): string[] {
  return [
    ...[...CURRENCY_OPTIONS, ...THEME_OPTIONS].map((option) => option.short ?? option.label),
    ...moneyFormatOptions.map((option) => option.label),
  ];
}
