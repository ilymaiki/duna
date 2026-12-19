import type { IconName } from '../shared/icon/icons';

export type Currency = 'EUR' | 'GBP' | 'USD';

export type CategoryColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface StoredCategory {
  id: string;
  name: string;
  description: string;
  predefined: boolean;
  archived: boolean;
  icon: IconName;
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
  amount: string;
}

export interface Settings {
  currency: Currency;
  name: string;
  welcomed: boolean;
  reduceMotion: boolean;
}

export interface StoredData {
  version: 1;
  settings: Settings;
  categories: StoredCategory[];
  expenses: StoredExpense[];
  limits: StoredLimit[];
}

export type Category = StoredCategory;

export interface Expense extends Omit<StoredExpense, 'amount'> {
  amountCents: number;
}

export interface Limit extends Omit<StoredLimit, 'amount'> {
  amountCents: number;
}

export interface AppData {
  version: 1;
  settings: Settings;
  categories: Category[];
  expenses: Expense[];
  limits: Limit[];
}
