import { describe, expect, it } from 'vitest';
import { MAX_MONTH_START_DAY } from '../models';
import { createDefaultData } from '../storage/default-data';
import { MAX_PERSON_NAME_LENGTH } from '../values/text/name';
import {
  completeWelcome,
  setCurrency,
  setMoneyFormat,
  setMonthStartDay,
  setName,
  setReduceMotion,
  setTheme,
} from './settings';

const data = createDefaultData();

describe('setName', () => {
  it('saves the normalized name without touching the input', () => {
    expect(setName(data, '  Ana   Mar ')?.settings.name).toBe('Ana Mar');
    expect(data).toEqual(createDefaultData());
  });

  it('accepts a blank name as no name', () => {
    expect(setName(data, '   ')?.settings.name).toBe('');
  });

  it('returns null for a name that is too long', () => {
    expect(setName(data, 'a'.repeat(MAX_PERSON_NAME_LENGTH + 1))).toBeNull();
  });
});

describe('completeWelcome', () => {
  it('saves the name and marks the welcome done', () => {
    expect(completeWelcome(data, 'Ana')?.settings).toMatchObject({ name: 'Ana', welcomed: true });
    expect(data).toEqual(createDefaultData());
  });

  it('returns null for a name that is too long', () => {
    expect(completeWelcome(data, 'a'.repeat(MAX_PERSON_NAME_LENGTH + 1))).toBeNull();
  });
});

describe('setMonthStartDay', () => {
  it('accepts the first and last days', () => {
    expect(setMonthStartDay(data, 1)?.settings.monthStartDay).toBe(1);
    expect(setMonthStartDay(data, MAX_MONTH_START_DAY)?.settings.monthStartDay).toBe(
      MAX_MONTH_START_DAY,
    );
    expect(data).toEqual(createDefaultData());
  });

  it('returns null out of range or with decimals', () => {
    expect(setMonthStartDay(data, 0)).toBeNull();
    expect(setMonthStartDay(data, MAX_MONTH_START_DAY + 1)).toBeNull();
    expect(setMonthStartDay(data, 1.5)).toBeNull();
  });
});

describe('simple settings', () => {
  it('changes only the chosen setting', () => {
    expect(setReduceMotion(data, true).settings).toEqual({ ...data.settings, reduceMotion: true });
    expect(setTheme(data, 'light').settings).toEqual({ ...data.settings, theme: 'light' });
    expect(setCurrency(data, 'GBP').settings).toEqual({ ...data.settings, currency: 'GBP' });
    expect(setMoneyFormat(data, 'point').settings).toEqual({
      ...data.settings,
      moneyFormat: 'point',
    });
    expect(data).toEqual(createDefaultData());
  });
});
