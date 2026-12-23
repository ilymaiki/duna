import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import {
  archiveCategory,
  createCategory,
  deleteCategory,
  unarchiveCategory,
  updateCategory,
  type CategoryInput,
} from './categories/categories';
import { addShortcut, moveShortcut, removeShortcut } from './categories/shortcuts';
import {
  addExpense,
  deleteAllExpenses,
  deleteExpense,
  updateExpense,
  type ExpenseInput,
} from './expenses/expenses';
import type { AppData, Currency, MoneyFormat, Theme } from './models';
import {
  completeWelcome,
  setCurrency,
  setMoneyFormat,
  setMonthStartDay,
  setName,
  setReduceMotion,
  setTheme,
} from './settings/settings';
import { createDefaultData } from './storage/default-data';
import { parseStoredData, serializeData } from './storage/stored-data';
import { newId } from './values/text/id';

const STORAGE_KEY = 'duna-data';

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
        const data = createDefaultData();
        this.dataState.set(data);
        await this.write(data);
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

  setName(text: string): Promise<boolean> {
    return this.commit((data) => setName(data, text));
  }

  completeWelcome(text: string): Promise<boolean> {
    return this.commit((data) => completeWelcome(data, text));
  }

  setReduceMotion(value: boolean): Promise<boolean> {
    return this.commit((data) => setReduceMotion(data, value));
  }

  setTheme(value: Theme): Promise<boolean> {
    return this.commit((data) => setTheme(data, value));
  }

  setCurrency(value: Currency): Promise<boolean> {
    return this.commit((data) => setCurrency(data, value));
  }

  setMonthStartDay(value: number): Promise<boolean> {
    return this.commit((data) => setMonthStartDay(data, value));
  }

  setMoneyFormat(value: MoneyFormat): Promise<boolean> {
    return this.commit((data) => setMoneyFormat(data, value));
  }

  deleteAllExpenses(): Promise<boolean> {
    return this.commit((data) => deleteAllExpenses(data));
  }

  resetAll(): Promise<boolean> {
    return this.commit(() => createDefaultData());
  }

  async createCategory(
    input: CategoryInput,
    { addShortcut }: { addShortcut: boolean },
  ): Promise<string | null> {
    const id = newId();
    const saved = await this.commit((data) =>
      createCategory(data, input, { id, today: new Date(), addShortcut }),
    );
    return saved ? id : null;
  }

  async addExpense(input: ExpenseInput): Promise<string | null> {
    const id = newId();
    const saved = await this.commit((data) => addExpense(data, input, { id, today: new Date() }));
    return saved ? id : null;
  }

  updateExpense(id: string, input: ExpenseInput): Promise<boolean> {
    return this.commit((data) => updateExpense(data, id, input, new Date()));
  }

  deleteExpense(id: string): Promise<boolean> {
    return this.commit((data) => deleteExpense(data, id));
  }

  updateCategory(id: string, input: CategoryInput): Promise<boolean> {
    return this.commit((data) => updateCategory(data, id, input, new Date()));
  }

  archiveCategory(id: string): Promise<boolean> {
    return this.commit((data) => archiveCategory(data, id));
  }

  unarchiveCategory(id: string): Promise<boolean> {
    return this.commit((data) => unarchiveCategory(data, id));
  }

  deleteCategory(id: string): Promise<boolean> {
    return this.commit((data) => deleteCategory(data, id));
  }

  addShortcut(id: string): Promise<boolean> {
    return this.commit((data) => addShortcut(data, id));
  }

  removeShortcut(id: string): Promise<boolean> {
    return this.commit((data) => removeShortcut(data, id));
  }

  moveShortcut(from: number, to: number): Promise<boolean> {
    return this.commit((data) => moveShortcut(data, from, to));
  }

  private async commit(change: (data: AppData) => AppData | null): Promise<boolean> {
    const data = this.dataState();
    const next = data === null ? null : change(data);
    if (next === null) {
      return false;
    }
    await this.write(next);
    this.dataState.set(next);
    return true;
  }

  private write(data: AppData): Promise<void> {
    return Preferences.set({ key: STORAGE_KEY, value: serializeData(data) });
  }
}
