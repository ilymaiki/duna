import { isCategoryColor } from '../values/color/color';
import { CATEGORY_ICONS, type CategoryIcon } from '../../shared/icon/icons';
import { formatStoredAmount, parseAmount } from '../values/money/amount';
import { isValidIsoDate } from '../values/dates/date';
import { normalizeName } from '../values/text/name';
import { cleanShortcuts, defaultShortcuts } from '../categories/shortcuts';
import { MAX_MONTH_START_DAY, MONEY_FORMATS } from '../models';
import type {
  AppData,
  Category,
  CategoryColor,
  Currency,
  Expense,
  Limit,
  MoneyFormat,
  StoredCategory,
  StoredData,
  Theme,
} from '../models';

const CURRENCIES: readonly string[] = ['EUR', 'GBP', 'USD'];
const THEMES: readonly string[] = ['light', 'dark', 'system'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCategoryIcon(value: unknown): value is CategoryIcon {
  return typeof value === 'string' && (CATEGORY_ICONS as readonly string[]).includes(value);
}

function parseCategory(value: unknown): Category | null {
  if (!isRecord(value)) {
    return null;
  }
  const { id, name, description, predefined, archived, icon, color } = value;
  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof description !== 'string' ||
    typeof predefined !== 'boolean' ||
    typeof archived !== 'boolean' ||
    !isCategoryIcon(icon) ||
    !isCategoryColor(color)
  ) {
    return null;
  }
  return { id, name, description, predefined, archived, icon, color };
}

function parseExpense(value: unknown): Expense | null {
  if (!isRecord(value)) {
    return null;
  }
  const { id, categoryId, title, amount, date, description } = value;
  if (
    typeof id !== 'string' ||
    typeof categoryId !== 'string' ||
    typeof title !== 'string' ||
    typeof amount !== 'string' ||
    typeof date !== 'string' ||
    (description !== undefined && typeof description !== 'string')
  ) {
    return null;
  }
  const amountCents = parseAmount(amount);
  if (amountCents === null || amountCents === 0 || !isValidIsoDate(date) || title.trim() === '') {
    return null;
  }
  const expense: Expense = { id, categoryId, title, amountCents, date };
  if (description !== undefined) {
    expense.description = description;
  }
  return expense;
}

function parseLimit(value: unknown): Limit | null {
  if (!isRecord(value)) {
    return null;
  }
  const { categoryId, month, amount } = value;
  if (typeof categoryId !== 'string' || typeof month !== 'string') {
    return null;
  }
  if (amount === null) {
    return { categoryId, month, amountCents: null };
  }
  if (typeof amount !== 'string') {
    return null;
  }
  const amountCents = parseAmount(amount);
  if (amountCents === null) {
    return null;
  }
  return { categoryId, month, amountCents };
}

function parseList<T>(value: unknown, parseItem: (item: unknown) => T | null): T[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const result: T[] = [];
  for (const item of value) {
    const parsed = parseItem(item);
    if (parsed === null) {
      return null;
    }
    result.push(parsed);
  }
  return result;
}

export function parseStoredData(raw: string): AppData | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(json) || json['version'] !== 1 || !isRecord(json['settings'])) {
    return null;
  }
  const currency = json['settings']['currency'];
  if (typeof currency !== 'string' || !CURRENCIES.includes(currency)) {
    return null;
  }
  const name = json['settings']['name'] ?? '';
  if (typeof name !== 'string' || (name !== '' && normalizeName(name) !== name)) {
    return null;
  }
  const welcomed = json['settings']['welcomed'] ?? name !== '';
  if (typeof welcomed !== 'boolean') {
    return null;
  }
  const reduceMotion = json['settings']['reduceMotion'] ?? false;
  if (typeof reduceMotion !== 'boolean') {
    return null;
  }
  const theme = json['settings']['theme'] ?? 'dark';
  if (typeof theme !== 'string' || !THEMES.includes(theme)) {
    return null;
  }
  const monthStartDay = json['settings']['monthStartDay'] ?? 1;
  if (
    typeof monthStartDay !== 'number' ||
    !Number.isInteger(monthStartDay) ||
    monthStartDay < 1 ||
    monthStartDay > MAX_MONTH_START_DAY
  ) {
    return null;
  }
  const moneyFormat = json['settings']['moneyFormat'] ?? 'comma';
  if (
    typeof moneyFormat !== 'string' ||
    !(MONEY_FORMATS as readonly string[]).includes(moneyFormat)
  ) {
    return null;
  }
  const categories = parseList(json['categories'], parseCategory);
  const expenses = parseList(json['expenses'], parseExpense);
  const limits = parseList(json['limits'], parseLimit);
  if (categories === null || expenses === null || limits === null) {
    return null;
  }
  const categoryIds = new Set(categories.map((category) => category.id));
  if (expenses.some((expense) => !categoryIds.has(expense.categoryId))) {
    return null;
  }
  const rawShortcuts = json['shortcuts'] ?? defaultShortcuts(categories);
  if (!Array.isArray(rawShortcuts) || !rawShortcuts.every((id) => typeof id === 'string')) {
    return null;
  }
  return {
    version: 1,
    settings: {
      currency: currency as Currency,
      name,
      welcomed,
      reduceMotion,
      theme: theme as Theme,
      monthStartDay,
      moneyFormat: moneyFormat as MoneyFormat,
    },
    categories,
    shortcuts: cleanShortcuts(rawShortcuts as string[], categories),
    expenses,
    limits,
  };
}

export function serializeData(data: AppData): string {
  const stored: StoredData = {
    version: 1,
    settings: {
      currency: data.settings.currency,
      name: data.settings.name,
      welcomed: data.settings.welcomed,
      reduceMotion: data.settings.reduceMotion,
      theme: data.settings.theme,
      monthStartDay: data.settings.monthStartDay,
      moneyFormat: data.settings.moneyFormat,
    },
    categories: data.categories.map((category): StoredCategory => ({ ...category })),
    shortcuts: [...data.shortcuts],
    expenses: data.expenses.map(({ amountCents, ...rest }) => ({
      ...rest,
      amount: formatStoredAmount(amountCents),
    })),
    limits: data.limits.map(({ amountCents, ...rest }) => ({
      ...rest,
      amount: amountCents === null ? null : formatStoredAmount(amountCents),
    })),
  };
  return JSON.stringify(stored, null, 2);
}
