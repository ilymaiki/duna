import { isCategoryColor } from './values/color';
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { createDefaultData } from './storage/default-data';
import { newId } from './values/id';
import { CATEGORY_ICONS, type CategoryIcon } from '../shared/icon/icons';
import { canDeleteCategory, isCategoryNameTaken, setLimitForMonth } from './categories/categories';
import {
  MAX_MONTH_START_DAY,
  MAX_SHORTCUTS,
  type AppData,
  type Category,
  type CategoryColor,
  type Currency,
  type MoneyFormat,
  type Theme,
} from './models';
import { isoDate } from './values/date';
import { cleanExpenseInput, type ExpenseInput } from './expenses/expenses';
import { monthKey } from './values/month';
import {
  MAX_CATEGORY_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  normalizeName,
  normalizeOptionalName,
} from './values/name';
import { parseStoredData, serializeData } from './storage/stored-data';

const STORAGE_KEY = 'duna-data';

export interface CategoryInput {
  name: string;
  description: string;
  icon: CategoryIcon;
  color: CategoryColor;
  limitCents: number | null;
}

function cleanCategoryInput(
  input: CategoryInput,
  categories: Category[],
  exceptId?: string,
): CategoryInput | null {
  const name = normalizeName(input.name, MAX_CATEGORY_NAME_LENGTH);
  const description = input.description.trim();
  if (
    name === null ||
    Array.from(description).length > MAX_DESCRIPTION_LENGTH ||
    isCategoryNameTaken(name, categories, exceptId) ||
    !CATEGORY_ICONS.includes(input.icon) ||
    !isCategoryColor(input.color) ||
    (input.limitCents !== null && (!Number.isSafeInteger(input.limitCents) || input.limitCents < 0))
  ) {
    return null;
  }
  return { ...input, name, description };
}

export type DataStatus = 'loading' | 'ready' | 'error';

@Injectable({ providedIn: 'root' })
export class DataStore {
  private readonly statusState = signal<DataStatus>('loading');
  private readonly dataState = signal<AppData | null>(null);

  readonly status = this.statusState.asReadonly();
  readonly data = this.dataState.asReadonly();

  async load(): Promise<void> {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEY });
      if (value === null) {
        this.dataState.set(createDefaultData());
        await this.save();
        this.statusState.set('ready');
        return;
      }
      const parsed = parseStoredData(value);
      if (parsed === null) {
        this.statusState.set('error');
        return;
      }
      this.dataState.set(parsed);
      this.statusState.set('ready');
    } catch {
      this.statusState.set('error');
    }
  }

  async setName(text: string): Promise<boolean> {
    const data = this.dataState();
    const name = normalizeOptionalName(text);
    if (data === null || name === null) {
      return false;
    }
    const next: AppData = { ...data, settings: { ...data.settings, name } };
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(next) });
    this.dataState.set(next);
    return true;
  }

  async completeWelcome(text: string): Promise<boolean> {
    const data = this.dataState();
    const name = normalizeOptionalName(text);
    if (data === null || name === null) {
      return false;
    }
    const next: AppData = { ...data, settings: { ...data.settings, name, welcomed: true } };
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(next) });
    this.dataState.set(next);
    return true;
  }

  async setReduceMotion(value: boolean): Promise<boolean> {
    const data = this.dataState();
    if (data === null) {
      return false;
    }
    const next: AppData = { ...data, settings: { ...data.settings, reduceMotion: value } };
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(next) });
    this.dataState.set(next);
    return true;
  }

  async setTheme(value: Theme): Promise<boolean> {
    const data = this.dataState();
    if (data === null) {
      return false;
    }
    const next: AppData = { ...data, settings: { ...data.settings, theme: value } };
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(next) });
    this.dataState.set(next);
    return true;
  }

  async setCurrency(value: Currency): Promise<boolean> {
    const data = this.dataState();
    if (data === null) {
      return false;
    }
    const next: AppData = { ...data, settings: { ...data.settings, currency: value } };
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(next) });
    this.dataState.set(next);
    return true;
  }

  async setMonthStartDay(value: number): Promise<boolean> {
    const data = this.dataState();
    if (data === null || !Number.isInteger(value) || value < 1 || value > MAX_MONTH_START_DAY) {
      return false;
    }
    await this.commit({ ...data, settings: { ...data.settings, monthStartDay: value } });
    return true;
  }

  async setMoneyFormat(value: MoneyFormat): Promise<boolean> {
    const data = this.dataState();
    if (data === null) {
      return false;
    }
    await this.commit({ ...data, settings: { ...data.settings, moneyFormat: value } });
    return true;
  }

  // Softer erase: the expenses go, categories, limits, shortcuts and settings stay.
  async deleteAllExpenses(): Promise<boolean> {
    const data = this.dataState();
    if (data === null) {
      return false;
    }
    await this.commit({ ...data, expenses: [] });
    return true;
  }

  // Harder erase: back to a fresh install (welcome included).
  async resetAll(): Promise<boolean> {
    if (this.dataState() === null) {
      return false;
    }
    await this.commit(createDefaultData());
    return true;
  }

  async createCategory(
    input: CategoryInput,
    options: { addShortcut: boolean },
  ): Promise<string | null> {
    const data = this.dataState();
    const clean = data === null ? null : cleanCategoryInput(input, data.categories);
    if (data === null || clean === null) {
      return null;
    }
    const id = newId();
    const category: Category = {
      id,
      name: clean.name,
      description: clean.description,
      predefined: false,
      archived: false,
      icon: clean.icon,
      color: clean.color,
    };
    const canAddShortcut = options.addShortcut && data.shortcuts.length < MAX_SHORTCUTS;
    const next: AppData = {
      ...data,
      categories: [...data.categories, category],
      shortcuts: canAddShortcut ? [...data.shortcuts, id] : data.shortcuts,
      limits:
        clean.limitCents === null
          ? data.limits
          : setLimitForMonth(
              data.limits,
              id,
              monthKey(new Date(), data.settings.monthStartDay),
              clean.limitCents,
            ),
    };
    await this.commit(next);
    return id;
  }

  async addExpense(input: ExpenseInput): Promise<string | null> {
    const data = this.dataState();
    const clean =
      data === null ? null : cleanExpenseInput(input, data.categories, isoDate(new Date()));
    if (data === null || clean === null) {
      return null;
    }
    const id = newId();
    await this.commit({ ...data, expenses: [...data.expenses, { id, ...clean }] });
    return id;
  }

  async updateExpense(id: string, input: ExpenseInput): Promise<boolean> {
    const data = this.dataState();
    const current = data?.expenses.find((e) => e.id === id);
    if (data === null || current === undefined) {
      return false;
    }
    const clean = cleanExpenseInput(input, data.categories, isoDate(new Date()), {
      allowArchivedCategoryId: current.categoryId,
    });
    if (clean === null) {
      return false;
    }
    await this.commit({
      ...data,
      expenses: data.expenses.map((e) => (e.id === id ? { id, ...clean } : e)),
    });
    return true;
  }

  async deleteExpense(id: string): Promise<boolean> {
    const data = this.dataState();
    if (data === null || !data.expenses.some((e) => e.id === id)) {
      return false;
    }
    await this.commit({ ...data, expenses: data.expenses.filter((e) => e.id !== id) });
    return true;
  }

  async updateCategory(id: string, input: CategoryInput): Promise<boolean> {
    const data = this.dataState();
    if (data === null || !data.categories.some((c) => c.id === id)) {
      return false;
    }
    const clean = cleanCategoryInput(input, data.categories, id);
    if (clean === null) {
      return false;
    }
    const next: AppData = {
      ...data,
      categories: data.categories.map((c) =>
        c.id === id
          ? {
              ...c,
              name: clean.name,
              description: clean.description,
              icon: clean.icon,
              color: clean.color,
            }
          : c,
      ),
      limits: setLimitForMonth(
        data.limits,
        id,
        monthKey(new Date(), data.settings.monthStartDay),
        clean.limitCents,
      ),
    };
    await this.commit(next);
    return true;
  }

  async archiveCategory(id: string): Promise<boolean> {
    const data = this.dataState();
    const category = data?.categories.find((c) => c.id === id);
    if (data === null || category === undefined || category.archived) {
      return false;
    }
    await this.commit({
      ...data,
      categories: data.categories.map((c) => (c.id === id ? { ...c, archived: true } : c)),
      shortcuts: data.shortcuts.filter((shortcut) => shortcut !== id),
    });
    return true;
  }

  async unarchiveCategory(id: string): Promise<boolean> {
    const data = this.dataState();
    const category = data?.categories.find((c) => c.id === id);
    if (data === null || category === undefined || !category.archived) {
      return false;
    }
    await this.commit({
      ...data,
      categories: data.categories.map((c) => (c.id === id ? { ...c, archived: false } : c)),
    });
    return true;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const data = this.dataState();
    if (data === null || !canDeleteCategory(data, id)) {
      return false;
    }
    await this.commit({
      ...data,
      categories: data.categories.filter((c) => c.id !== id),
      shortcuts: data.shortcuts.filter((shortcut) => shortcut !== id),
      limits: data.limits.filter((l) => l.categoryId !== id),
    });
    return true;
  }

  async addShortcut(id: string): Promise<boolean> {
    const data = this.dataState();
    const category = data?.categories.find((c) => c.id === id);
    if (
      data === null ||
      category === undefined ||
      category.archived ||
      data.shortcuts.includes(id) ||
      data.shortcuts.length >= MAX_SHORTCUTS
    ) {
      return false;
    }
    await this.commit({ ...data, shortcuts: [...data.shortcuts, id] });
    return true;
  }

  async removeShortcut(id: string): Promise<boolean> {
    const data = this.dataState();
    if (data === null || !data.shortcuts.includes(id)) {
      return false;
    }
    await this.commit({ ...data, shortcuts: data.shortcuts.filter((shortcut) => shortcut !== id) });
    return true;
  }

  async moveShortcut(from: number, to: number): Promise<boolean> {
    const data = this.dataState();
    if (data === null) {
      return false;
    }
    const last = data.shortcuts.length - 1;
    if (
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      from < 0 ||
      to < 0 ||
      from > last ||
      to > last
    ) {
      return false;
    }
    const shortcuts = [...data.shortcuts];
    const [moved] = shortcuts.splice(from, 1);
    shortcuts.splice(to, 0, moved);
    await this.commit({ ...data, shortcuts });
    return true;
  }

  private async commit(next: AppData): Promise<void> {
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(next) });
    this.dataState.set(next);
  }

  private async save(): Promise<void> {
    const data = this.dataState();
    if (data === null) {
      return;
    }
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(data) });
  }
}
