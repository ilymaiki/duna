import {
  MAX_MONTH_START_DAY,
  type AppData,
  type Currency,
  type MoneyFormat,
  type Settings,
  type Theme,
} from '../models';
import { normalizeOptionalName } from '../values/text/name';

function setSettings(data: AppData, changes: Partial<Settings>): AppData {
  return { ...data, settings: { ...data.settings, ...changes } };
}

export function setName(data: AppData, text: string): AppData | null {
  const name = normalizeOptionalName(text);
  return name === null ? null : setSettings(data, { name });
}

export function completeWelcome(data: AppData, text: string): AppData | null {
  const name = normalizeOptionalName(text);
  return name === null ? null : setSettings(data, { name, welcomed: true });
}

export function setReduceMotion(data: AppData, reduceMotion: boolean): AppData {
  return setSettings(data, { reduceMotion });
}

export function setTheme(data: AppData, theme: Theme): AppData {
  return setSettings(data, { theme });
}

export function setCurrency(data: AppData, currency: Currency): AppData {
  return setSettings(data, { currency });
}

export function setMonthStartDay(data: AppData, monthStartDay: number): AppData | null {
  if (
    !Number.isInteger(monthStartDay) ||
    monthStartDay < 1 ||
    monthStartDay > MAX_MONTH_START_DAY
  ) {
    return null;
  }
  return setSettings(data, { monthStartDay });
}

export function setMoneyFormat(data: AppData, moneyFormat: MoneyFormat): AppData {
  return setSettings(data, { moneyFormat });
}
