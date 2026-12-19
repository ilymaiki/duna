import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { createDefaultData } from './default-data';
import type { AppData } from './models';
import { normalizeOptionalName } from './name';
import { parseStoredData, serializeData } from './stored-data';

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

  private async save(): Promise<void> {
    const data = this.dataState();
    if (data === null) {
      return;
    }
    await Preferences.set({ key: STORAGE_KEY, value: serializeData(data) });
  }
}
