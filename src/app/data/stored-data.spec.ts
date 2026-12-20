import { describe, expect, it } from 'vitest';
import { parseStoredData, serializeData } from './stored-data';

const valid = {
  version: 1,
  settings: { currency: 'EUR', name: 'Ana', welcomed: true, reduceMotion: true },
  categories: [
    {
      id: 'food',
      name: 'Comida',
      description: '',
      predefined: true,
      archived: false,
      icon: 'food',
      color: 2,
    },
  ],
  shortcuts: ['food'],
  expenses: [
    { id: 'e1', categoryId: 'food', title: 'Pan', amount: '30.50', date: '2026-10-15' },
    {
      id: 'e2',
      categoryId: 'food',
      title: 'Cena',
      amount: '0.05',
      date: '2026-10-16',
      description: 'Con amigos',
    },
  ],
  limits: [{ categoryId: 'food', month: '2026-10', amount: '200.00' }],
};

function parse(overrides: Record<string, unknown> = {}): ReturnType<typeof parseStoredData> {
  return parseStoredData(JSON.stringify({ ...valid, ...overrides }));
}

describe('parseStoredData', () => {
  it('converts a valid JSON to cents', () => {
    const data = parseStoredData(JSON.stringify(valid));
    expect(data).not.toBeNull();
    expect(data?.expenses[0].amountCents).toBe(3050);
    expect(data?.expenses[1].amountCents).toBe(5);
    expect(data?.expenses[1].description).toBe('Con amigos');
    expect(data?.expenses[0].description).toBeUndefined();
    expect(data?.limits[0].amountCents).toBe(20000);
  });

  it('round-trips through serializeData', () => {
    const data = parseStoredData(JSON.stringify(valid));
    expect(data).not.toBeNull();
    const text = serializeData(data!);
    expect(JSON.parse(text)).toEqual(valid);
    expect(parseStoredData(text)).toEqual(data);
  });

  it('accepts a null limit amount and round-trips it', () => {
    const withNull = {
      ...valid,
      limits: [...valid.limits, { categoryId: 'food', month: '2026-11', amount: null }],
    };
    const data = parseStoredData(JSON.stringify(withNull));
    expect(data?.limits[1].amountCents).toBeNull();
    const text = serializeData(data!);
    expect(JSON.parse(text)).toEqual(withNull);
    expect(parseStoredData(text)).toEqual(data);
  });

  describe('shortcuts', () => {
    const predefined = ['housing', 'groceries', 'transport', 'leisure', 'sporadic'].map((id) => ({
      ...valid.categories[0],
      id,
      name: id,
    }));
    const { shortcuts: _omitted, ...withoutShortcuts } = valid;

    function parseWithout(categories: unknown[]): ReturnType<typeof parseStoredData> {
      return parseStoredData(JSON.stringify({ ...withoutShortcuts, categories }));
    }

    it('fills the active predefined categories when missing', () => {
      expect(parseWithout(predefined)?.shortcuts).toEqual([
        'housing',
        'groceries',
        'transport',
        'leisure',
        'sporadic',
      ]);
    });

    it('leaves out an archived predefined category when missing', () => {
      const categories = predefined.map((c) => (c.id === 'groceries' ? { ...c, archived: true } : c));
      expect(parseWithout(categories)?.shortcuts).toEqual([
        'housing',
        'transport',
        'leisure',
        'sporadic',
      ]);
    });

    it('cleans unknown, archived and duplicate ids', () => {
      const categories = [...predefined, { ...valid.categories[0], id: 'old', archived: true }];
      expect(
        parse({ categories, shortcuts: ['nope', 'old', 'housing', 'housing', 'leisure'] })
          ?.shortcuts,
      ).toEqual(['housing', 'leisure']);
    });

    it('cuts at 5 ids', () => {
      const categories = [
        ...predefined,
        { ...valid.categories[0], id: 'extra1' },
        { ...valid.categories[0], id: 'extra2' },
      ];
      const shortcuts = categories.map((c) => c.id);
      expect(parse({ categories, shortcuts })?.shortcuts).toEqual(shortcuts.slice(0, 5));
    });

    it('accepts an empty list', () => {
      expect(parse({ shortcuts: [] })?.shortcuts).toEqual([]);
    });

    it('rejects shortcuts that are not a list of text', () => {
      expect(parse({ shortcuts: 'x' })).toBeNull();
      expect(parse({ shortcuts: [1] })).toBeNull();
      expect(parse({ shortcuts: null })?.shortcuts).toEqual([]);
    });

    it('round-trips', () => {
      const data = parse({ shortcuts: ['food'] });
      const text = serializeData(data!);
      expect(JSON.parse(text).shortcuts).toEqual(['food']);
      expect(parseStoredData(text)).toEqual(data);
    });
  });

  it('rejects a limit amount that is neither text nor null', () => {
    expect(parse({ limits: [{ ...valid.limits[0], amount: 5 }] })).toBeNull();
    expect(parse({ limits: [{ ...valid.limits[0], amount: undefined }] })).toBeNull();
  });

  it('rejects text that is not JSON', () => {
    expect(parseStoredData('not json')).toBeNull();
    expect(parseStoredData('')).toBeNull();
  });

  it('rejects version 2', () => {
    expect(parse({ version: 2 })).toBeNull();
  });

  it('rejects a badly formatted amount', () => {
    expect(
      parse({ expenses: [{ ...valid.expenses[0], amount: '30,5' }] }),
    ).toBeNull();
    expect(parse({ limits: [{ ...valid.limits[0], amount: '10' }] })).toBeNull();
  });

  it('rejects color 9', () => {
    expect(parse({ categories: [{ ...valid.categories[0], color: 9 }] })).toBeNull();
  });

  it('rejects an unknown icon, including inherited names', () => {
    expect(parse({ categories: [{ ...valid.categories[0], icon: 'rocket' }] })).toBeNull();
    expect(parse({ categories: [{ ...valid.categories[0], icon: 'toString' }] })).toBeNull();
  });

  it('rejects interface icons that are not category icons', () => {
    expect(parse({ categories: [{ ...valid.categories[0], icon: 'github' }] })).toBeNull();
  });

  it('accepts the new category icons', () => {
    expect(parse({ categories: [{ ...valid.categories[0], icon: 'travel' }] })).not.toBeNull();
  });

  it('rejects a missing categories field', () => {
    const { categories: _omitted, ...rest } = valid;
    expect(parseStoredData(JSON.stringify(rest))).toBeNull();
  });

  it('rejects an invalid currency', () => {
    expect(parse({ settings: { currency: 'JPY', name: 'Ana' } })).toBeNull();
  });

  it('reads a file saved before the name existed as an empty name', () => {
    expect(parse({ settings: { currency: 'EUR' } })?.settings.name).toBe('');
  });

  it('reads a file saved before reduceMotion existed as off', () => {
    expect(parse({ settings: { currency: 'EUR', name: 'Ana' } })?.settings.reduceMotion).toBe(
      false,
    );
  });

  it('rejects a reduceMotion that is not a boolean', () => {
    expect(parse({ settings: { currency: 'EUR', name: 'Ana', reduceMotion: 'yes' } })).toBeNull();
    expect(parse({ settings: { currency: 'EUR', name: 'Ana', reduceMotion: 1 } })).toBeNull();  });

  it('round-trips reduceMotion set to false', () => {
    const stored = { ...valid, settings: { ...valid.settings, reduceMotion: false } };
    const data = parseStoredData(JSON.stringify(stored));
    expect(data?.settings.reduceMotion).toBe(false);
    const text = serializeData(data!);
    expect(JSON.parse(text)).toEqual(stored);
    expect(parseStoredData(text)).toEqual(data);
  });

  it('rejects a name that is not text, not clean or too long', () => {
    expect(parse({ settings: { currency: 'EUR', name: 7 } })).toBeNull();
    expect(parse({ settings: { currency: 'EUR', name: '  Ana ' } })).toBeNull();
    expect(parse({ settings: { currency: 'EUR', name: 'a'.repeat(31) } })).toBeNull();
  });

  it('reads a file saved before welcomed existed as done only if it has a name', () => {
    expect(parse({ settings: { currency: 'EUR', name: 'Ana' } })?.settings.welcomed).toBe(true);
    expect(parse({ settings: { currency: 'EUR', name: '' } })?.settings.welcomed).toBe(false);
    expect(parse({ settings: { currency: 'EUR' } })?.settings.welcomed).toBe(false);
  });

  it('keeps a saved welcomed whatever the name', () => {
    expect(parse({ settings: { currency: 'EUR', name: '', welcomed: true } })?.settings.welcomed).toBe(
      true,
    );
    expect(
      parse({ settings: { currency: 'EUR', name: 'Ana', welcomed: false } })?.settings.welcomed,
    ).toBe(false);
  });

  it('rejects a welcomed that is not a boolean', () => {
    expect(parse({ settings: { currency: 'EUR', name: 'Ana', welcomed: 'yes' } })).toBeNull();
    expect(parse({ settings: { currency: 'EUR', name: 'Ana', welcomed: 1 } })).toBeNull();
  });

  it('saves welcomed, also without a name', () => {
    const stored = { ...valid, settings: { ...valid.settings, name: '', welcomed: true } };
    const data = parseStoredData(JSON.stringify(stored));
    expect(data?.settings.welcomed).toBe(true);
    const text = serializeData(data!);
    expect(JSON.parse(text).settings.welcomed).toBe(true);
    expect(JSON.parse(text)).toEqual(stored);
    const notYet = { ...valid, settings: { ...valid.settings, welcomed: false } };
    expect(JSON.parse(serializeData(parseStoredData(JSON.stringify(notYet))!)).settings.welcomed).toBe(
      false,
    );
  });
});
