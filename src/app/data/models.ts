import type { CategoryIcon } from '../shared/icon/icons';

export const MAX_SHORTCUTS = 5;

export type Currency = 'EUR' | 'GBP' | 'USD';

export const MONEY_FORMATS = ['comma', 'plain', 'point'] as const;

export type MoneyFormat = (typeof MONEY_FORMATS)[number];

export const MAX_MONTH_START_DAY = 28;

export type Theme = 'light' | 'dark' | 'system';

export type PresetColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export type CustomColor = `#${string}`;
export type CategoryColor = PresetColor | CustomColor;

export interface StoredCategory {
  id: string;
  name: string;
  description: string;
  predefined: boolean;
  archived: boolean;
  icon: CategoryIcon;
  color: CategoryColor;
}

export interface StoredExpense {
  id: string;
  categoryId: string;
  title: string;
  amount: string;
  date: string;
  description?: string;
}

export interface StoredLimit {
  categoryId: string;
  month: string;
  amount: string | null;
}

export interface Settings {
  currency: Currency;
  name: string;
  welcomed: boolean;
  reduceMotion: boolean;
  theme: Theme;
  monthStartDay: number;
  moneyFormat: MoneyFormat;
}

export interface StoredData {
  version: 1;
  settings: Settings;
  categories: StoredCategory[];
  shortcuts: string[];
  expenses: StoredExpense[];
  limits: StoredLimit[];
}

export type Category = StoredCategory;

export interface Expense extends Omit<StoredExpense, 'amount'> {
  amountCents: number;
}

export interface Limit extends Omit<StoredLimit, 'amount'> {
  amountCents: number | null;
}

export interface AppData {
  version: 1;
  settings: Settings;
  categories: Category[];
  shortcuts: string[];
  expenses: Expense[];
  limits: Limit[];
}
