import { describe, expect, it } from 'vitest';
import { createDefaultData } from './default-data';
import { parseStoredData, serializeData } from './stored-data';

describe('createDefaultData', () => {
  it('has the 5 predefined categories and nothing else', () => {
    const data = createDefaultData();
    expect(data.categories).toHaveLength(5);
    expect(data.categories.every((c) => c.predefined && !c.archived)).toBe(true);
    expect(data.expenses).toEqual([]);
    expect(data.limits).toEqual([]);
  });

  it('starts with the five predefined shortcuts', () => {
    expect(createDefaultData().shortcuts).toEqual([
      'housing',
      'groceries',
      'transport',
      'leisure',
      'sporadic',
    ]);
  });

  it('starts with reduce motion off', () => {
    expect(createDefaultData().settings.reduceMotion).toBe(false);
    expect(createDefaultData().settings.theme).toBe('system');
  });

  it('starts without a name and before the welcome', () => {
    const { settings } = createDefaultData();
    expect(settings.name).toBe('');
    expect(settings.welcomed).toBe(false);
  });

  it('survives serialize and parse', () => {
    const data = createDefaultData();
    expect(parseStoredData(serializeData(data))).toEqual(data);
  });
});
