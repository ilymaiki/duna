import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { createDefaultData } from './storage/default-data';
import type { CategoryInput } from './categories/categories';
import { DataStore } from './data-store';
import type { ExpenseInput } from './expenses/expenses';
import type { AppData } from './models';
import { serializeData } from './storage/stored-data';

vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: vi.fn(), set: vi.fn() },
}));

describe('DataStore', () => {
  beforeEach(() => {
    vi.mocked(Preferences.get).mockReset();
    vi.mocked(Preferences.set).mockReset();
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
  });

  it('starts in loading', () => {
    const store = TestBed.inject(DataStore);
    expect(store.status()).toBe('loading');
    expect(store.data()).toBeNull();
  });

  it('creates and saves the default data when nothing is stored', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(store.status()).toBe('ready');
    expect(store.data()).toEqual(createDefaultData());
    expect(Preferences.set).toHaveBeenCalledTimes(1);
    expect(Preferences.set).toHaveBeenCalledWith({
      key: 'duna-data',
      value: serializeData(createDefaultData()),
    });
  });

  it('loads valid stored data without writing', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(store.status()).toBe('ready');
    expect(store.data()).toEqual(createDefaultData());
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('goes to error on corrupt data without writing', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: '{not json' });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(store.status()).toBe('error');
    expect(store.data()).toBeNull();
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('saves a clean name and updates the data', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setName('  Ana  ')).toBe(true);
    expect(store.data()?.settings.name).toBe('Ana');
    const saved = vi.mocked(Preferences.set).mock.calls[0][0].value;
    expect(JSON.parse(saved).settings.name).toBe('Ana');
  });

  it('removes the name when it is saved empty', async () => {
    const initial = createDefaultData();
    initial.settings.name = 'Ana';
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(initial) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setName('   ')).toBe(true);
    expect(store.data()?.settings.name).toBe('');
    const saved = vi.mocked(Preferences.set).mock.calls[0][0].value;
    expect(JSON.parse(saved).settings.name).toBe('');
  });

  it('does not save a name that is too long', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setName('a'.repeat(31))).toBe(false);
    expect(store.data()?.settings.name).toBe('');
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('keeps the old name in memory when writing fails', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
    const store = TestBed.inject(DataStore);
    await store.load();
    await expect(store.setName('Ana')).rejects.toThrow('disk full');
    expect(store.data()?.settings.name).toBe('');
  });

  it('saves the theme and updates the data', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setTheme('dark')).toBe(true);
    expect(store.data()?.settings.theme).toBe('dark');
    const saved = vi.mocked(Preferences.set).mock.calls[0][0];
    expect(saved.key).toBe('duna-data');
    expect(JSON.parse(saved.value).settings.theme).toBe('dark');
  });

  it('does not save the theme before the data is loaded', async () => {
    const store = TestBed.inject(DataStore);
    expect(await store.setTheme('dark')).toBe(false);
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('saves the currency and updates the data', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setCurrency('GBP')).toBe(true);
    expect(store.data()?.settings.currency).toBe('GBP');
    const saved = vi.mocked(Preferences.set).mock.calls[0][0];
    expect(JSON.parse(saved.value).settings.currency).toBe('GBP');
  });

  it('does not save the currency before the data is loaded', async () => {
    const store = TestBed.inject(DataStore);
    expect(await store.setCurrency('USD')).toBe(false);
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('keeps the saved currency when writing it fails', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
    await expect(store.setCurrency('USD')).rejects.toThrow('disk full');
    expect(store.data()?.settings.currency).toBe('EUR');
  });

  it('saves reduce motion and updates the data', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setReduceMotion(true)).toBe(true);
    expect(store.data()?.settings.reduceMotion).toBe(true);
    expect(Preferences.set).toHaveBeenCalledTimes(1);
    const saved = vi.mocked(Preferences.set).mock.calls[0][0];
    expect(saved.key).toBe('duna-data');
    expect(JSON.parse(saved.value).settings.reduceMotion).toBe(true);

    expect(await store.setReduceMotion(false)).toBe(true);
    expect(store.data()?.settings.reduceMotion).toBe(false);
    expect(
      JSON.parse(vi.mocked(Preferences.set).mock.calls[1][0].value).settings.reduceMotion,
    ).toBe(false);
  });

  it('does not save reduce motion without data', async () => {
    const store = TestBed.inject(DataStore);
    expect(await store.setReduceMotion(true)).toBe(false);
    expect(store.data()).toBeNull();
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('keeps the old reduce motion in memory when writing fails', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
    vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
    const store = TestBed.inject(DataStore);
    await store.load();
    await expect(store.setReduceMotion(true)).rejects.toThrow('disk full');
    expect(store.data()?.settings.reduceMotion).toBe(false);
  });

  describe('completeWelcome', () => {
    async function loaded() {
      vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(createDefaultData()) });
      const store = TestBed.inject(DataStore);
      await store.load();
      return store;
    }

    it('marks the welcome done and saves the name in one write', async () => {
      const store = await loaded();
      expect(await store.completeWelcome('  Ana  ')).toBe(true);
      expect(store.data()?.settings.welcomed).toBe(true);
      expect(store.data()?.settings.name).toBe('Ana');
      expect(Preferences.set).toHaveBeenCalledTimes(1);
      const saved = vi.mocked(Preferences.set).mock.calls[0][0];
      expect(saved.key).toBe('duna-data');
      expect(JSON.parse(saved.value).settings).toMatchObject({ name: 'Ana', welcomed: true });
    });

    it('marks the welcome done without a name', async () => {
      const store = await loaded();
      expect(await store.completeWelcome('')).toBe(true);
      expect(store.data()?.settings.welcomed).toBe(true);
      expect(store.data()?.settings.name).toBe('');
      expect(Preferences.set).toHaveBeenCalledTimes(1);
      expect(JSON.parse(vi.mocked(Preferences.set).mock.calls[0][0].value).settings).toMatchObject({
        name: '',
        welcomed: true,
      });
    });

    it('treats a blank name as no name', async () => {
      const store = await loaded();
      expect(await store.completeWelcome('   ')).toBe(true);
      expect(store.data()?.settings.name).toBe('');
      expect(store.data()?.settings.welcomed).toBe(true);
    });

    it('does nothing with a name that is too long', async () => {
      const store = await loaded();
      expect(await store.completeWelcome('a'.repeat(31))).toBe(false);
      expect(store.data()?.settings.welcomed).toBe(false);
      expect(store.data()?.settings.name).toBe('');
      expect(Preferences.set).not.toHaveBeenCalled();
    });

    it('does nothing without data', async () => {
      const store = TestBed.inject(DataStore);
      expect(await store.completeWelcome('Ana')).toBe(false);
      expect(store.data()).toBeNull();
      expect(Preferences.set).not.toHaveBeenCalled();
    });

    it('keeps the data in memory as it was when writing fails', async () => {
      const store = await loaded();
      const before = store.data();
      vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
      await expect(store.completeWelcome('Ana')).rejects.toThrow('disk full');
      expect(store.data()).toBe(before);
      expect(store.data()?.settings.welcomed).toBe(false);
      expect(store.data()?.settings.name).toBe('');
    });
  });

  it('does not save a name without data', async () => {
    const store = TestBed.inject(DataStore);
    expect(await store.setName('')).toBe(false);
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('keeps welcomed when the name changes', async () => {
    const initial = createDefaultData();
    initial.settings.name = 'Ana';
    initial.settings.welcomed = true;
    vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(initial) });
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(await store.setName('')).toBe(true);
    expect(store.data()?.settings.welcomed).toBe(true);
    expect(JSON.parse(vi.mocked(Preferences.set).mock.calls[0][0].value).settings.welcomed).toBe(
      true,
    );
  });

  describe('categories and shortcuts', () => {
    const input: CategoryInput = {
      name: 'Health',
      description: 'Doctor',
      icon: 'health',
      color: 6,
      limitCents: null,
    };

    async function loaded(data: AppData = createDefaultData()) {
      vi.mocked(Preferences.get).mockResolvedValue({ value: serializeData(data) });
      const store = TestBed.inject(DataStore);
      await store.load();
      return store;
    }

    function savedData() {
      const calls = vi.mocked(Preferences.set).mock.calls;
      return JSON.parse(calls[calls.length - 1][0].value);
    }

    function customData(): AppData {
      const data = createDefaultData();
      data.categories.push({
        id: 'custom',
        name: 'Gym',
        description: '',
        predefined: false,
        archived: false,
        icon: 'other',
        color: 7,
      });
      return data;
    }

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 11, 15));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    describe('createCategory', () => {
      it('creates a category at the end and saves it', async () => {
        const store = await loaded();
        const id = await store.createCategory(
          { ...input, name: '  New   name ', description: '  Doctor  ' },
          { addShortcut: false },
        );
        expect(id).toEqual(expect.any(String));
        const created = store.data()?.categories.at(-1);
        expect(created).toEqual({
          id,
          name: 'New name',
          description: 'Doctor',
          predefined: false,
          archived: false,
          icon: 'health',
          color: 6,
        });
        expect(store.data()?.shortcuts).toEqual(createDefaultData().shortcuts);
        expect(store.data()?.limits).toEqual([]);
        expect(Preferences.set).toHaveBeenCalledTimes(1);
        expect(savedData().categories.at(-1).id).toBe(id);
      });

      it('writes the limit in the current month', async () => {
        const store = await loaded();
        const id = await store.createCategory(
          { ...input, limitCents: 5050 },
          { addShortcut: false },
        );
        expect(store.data()?.limits).toEqual([
          { categoryId: id, month: '2026-12', amountCents: 5050 },
        ]);
        expect(savedData().limits).toEqual([{ categoryId: id, month: '2026-12', amount: '50.50' }]);
      });

      it('adds the shortcut at the end when there is room', async () => {
        const data = createDefaultData();
        data.shortcuts = ['housing'];
        const store = await loaded(data);
        const id = await store.createCategory(input, { addShortcut: true });
        expect(store.data()?.shortcuts).toEqual(['housing', id]);
        expect(savedData().shortcuts).toEqual(['housing', id]);
      });

      it('creates it without a shortcut when there is no room', async () => {
        const store = await loaded();
        const id = await store.createCategory(input, { addShortcut: true });
        expect(id).not.toBeNull();
        expect(store.data()?.categories.at(-1)?.id).toBe(id);
        expect(store.data()?.shortcuts).toEqual(createDefaultData().shortcuts);
        expect(store.data()?.shortcuts).toHaveLength(5);
      });

      it.each([
        ['same name', 'Piso'],
        ['other case', 'piso'],
        ['no accent', 'esporadicos'],
      ])('does not create a category with a taken name (%s)', async (_label, name) => {
        const store = await loaded();
        expect(await store.createCategory({ ...input, name }, { addShortcut: false })).toBeNull();
        expect(store.data()?.categories).toHaveLength(5);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does not create a category with the name of an archived one', async () => {
        const data = createDefaultData();
        data.categories[0].archived = true;
        data.shortcuts = data.shortcuts.filter((id) => id !== 'housing');
        const store = await loaded(data);
        expect(
          await store.createCategory({ ...input, name: 'PISO' }, { addShortcut: false }),
        ).toBeNull();
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it.each([
        ['empty name', { name: '   ' }],
        ['long name', { name: 'a'.repeat(31) }],
        ['unknown icon', { icon: 'github' as never }],
        ['color 0', { color: 0 as never }],
        ['color 12', { color: 12 as never }],
        ['color #zzz', { color: '#zzz' as never }],
        ['negative limit', { limitCents: -1 }],
        ['fractional limit', { limitCents: 1.5 }],
      ])('does not create a category with an invalid input (%s)', async (_label, overrides) => {
        const store = await loaded();
        expect(
          await store.createCategory({ ...input, ...overrides }, { addShortcut: false }),
        ).toBeNull();
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.createCategory(input, { addShortcut: false })).toBeNull();
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded();
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.createCategory(input, { addShortcut: true })).rejects.toThrow(
          'disk full',
        );
        expect(store.data()).toBe(before);
      });
    });

    describe('addExpense', () => {
      const expense: ExpenseInput = {
        categoryId: 'housing',
        title: 'Rent',
        amountCents: 3050,
        date: '2026-12-10',
        description: '',
      };

      it('creates the expense at the end and saves it', async () => {
        const store = await loaded();
        const id = await store.addExpense(expense);
        expect(id).toEqual(expect.any(String));
        expect(store.data()?.expenses.at(-1)).toEqual({
          id,
          categoryId: 'housing',
          title: 'Rent',
          amountCents: 3050,
          date: '2026-12-10',
        });
        expect(Preferences.set).toHaveBeenCalledTimes(1);
        const saved = savedData().expenses.at(-1);
        expect(saved.id).toBe(id);
        expect(saved.amount).toBe('30.50');
        expect(saved).not.toHaveProperty('description');
      });

      it('saves the trimmed description', async () => {
        const store = await loaded();
        await store.addExpense({ ...expense, description: '  First month  ' });
        expect(store.data()?.expenses.at(-1)?.description).toBe('First month');
        expect(savedData().expenses.at(-1).description).toBe('First month');
      });

      it.each([
        ['unknown category', { categoryId: 'nope' }],
        ['archived category', { categoryId: 'archived' }],
        ['empty title', { title: '   ' }],
        ['zero amount', { amountCents: 0 }],
        ['future date', { date: '2026-12-16' }],
        ['invalid date', { date: '2026-02-30' }],
        ['long description', { description: 'a'.repeat(201) }],
      ])('does not add an expense with an invalid input (%s)', async (_label, overrides) => {
        const data = customData();
        data.categories.push({
          ...data.categories[0],
          id: 'archived',
          name: 'Old',
          archived: true,
        });
        const store = await loaded(data);
        expect(await store.addExpense({ ...expense, ...overrides })).toBeNull();
        expect(store.data()?.expenses).toEqual([]);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.addExpense(expense)).toBeNull();
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded();
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.addExpense(expense)).rejects.toThrow('disk full');
        expect(store.data()).toBe(before);
      });
    });

    describe('updateExpense', () => {
      const original = {
        id: 'e2',
        categoryId: 'housing',
        title: 'Rent',
        amountCents: 3050,
        date: '2026-12-10',
        description: 'Old note',
      };
      const edit: ExpenseInput = {
        categoryId: 'housing',
        title: ' Rent 2 ',
        amountCents: 4000,
        date: '2026-12-11',
        description: '',
      };

      function withExpenses(): AppData {
        const data = customData();
        data.categories.push({
          ...data.categories[0],
          id: 'archived',
          name: 'Old',
          archived: true,
        });
        data.expenses = [
          { id: 'e1', categoryId: 'housing', title: 'A', amountCents: 100, date: '2026-12-01' },
          original,
          { id: 'e3', categoryId: 'archived', title: 'C', amountCents: 200, date: '2026-12-02' },
        ];
        return data;
      }

      it('replaces the expense in place, keeping its id, and saves', async () => {
        const store = await loaded(withExpenses());
        expect(await store.updateExpense('e2', edit)).toBe(true);
        const expenses = store.data()!.expenses;
        expect(expenses.map((e) => e.id)).toEqual(['e1', 'e2', 'e3']);
        expect(expenses[1]).toEqual({
          id: 'e2',
          categoryId: 'housing',
          title: 'Rent 2',
          amountCents: 4000,
          date: '2026-12-11',
        });
        expect(Preferences.set).toHaveBeenCalledTimes(1);
        const saved = savedData().expenses[1];
        expect(saved.id).toBe('e2');
        expect(saved.amount).toBe('40.00');
        expect(saved).not.toHaveProperty('description');
      });

      it('keeps an archived category when the expense already had it', async () => {
        const store = await loaded(withExpenses());
        expect(await store.updateExpense('e3', { ...edit, categoryId: 'archived' })).toBe(true);
        expect(store.data()!.expenses[2].categoryId).toBe('archived');
      });

      it.each([
        ['unknown category', { categoryId: 'nope' }],
        ['other archived category', { categoryId: 'archived' }],
        ['empty title', { title: '   ' }],
        ['zero amount', { amountCents: 0 }],
        ['future date', { date: '2026-12-16' }],
      ])('does not update with an invalid input (%s)', async (_label, overrides) => {
        const store = await loaded(withExpenses());
        const before = store.data();
        expect(await store.updateExpense('e2', { ...edit, ...overrides })).toBe(false);
        expect(store.data()).toBe(before);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing with an unknown id', async () => {
        const store = await loaded(withExpenses());
        expect(await store.updateExpense('nope', edit)).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.updateExpense('e2', edit)).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded(withExpenses());
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.updateExpense('e2', edit)).rejects.toThrow('disk full');
        expect(store.data()).toBe(before);
      });
    });

    describe('deleteExpense', () => {
      function withExpenses(): AppData {
        const data = customData();
        data.expenses = [
          { id: 'e1', categoryId: 'housing', title: 'A', amountCents: 100, date: '2026-12-01' },
          { id: 'e2', categoryId: 'housing', title: 'B', amountCents: 200, date: '2026-12-02' },
        ];
        return data;
      }

      it('removes only that expense and saves', async () => {
        const store = await loaded(withExpenses());
        expect(await store.deleteExpense('e1')).toBe(true);
        expect(store.data()!.expenses.map((e) => e.id)).toEqual(['e2']);
        expect(Preferences.set).toHaveBeenCalledTimes(1);
        expect(savedData().expenses.map((e: { id: string }) => e.id)).toEqual(['e2']);
      });

      it('does nothing with an unknown id', async () => {
        const store = await loaded(withExpenses());
        const before = store.data();
        expect(await store.deleteExpense('nope')).toBe(false);
        expect(store.data()).toBe(before);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.deleteExpense('e1')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded(withExpenses());
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.deleteExpense('e1')).rejects.toThrow('disk full');
        expect(store.data()).toBe(before);
      });
    });

    describe('updateCategory', () => {
      it('updates the fields and saves', async () => {
        const store = await loaded(customData());
        expect(
          await store.updateCategory('custom', {
            name: ' Gym 2 ',
            description: ' Weights ',
            icon: 'travel',
            color: 3,
            limitCents: null,
          }),
        ).toBe(true);
        expect(store.data()?.categories.find((c) => c.id === 'custom')).toMatchObject({
          name: 'Gym 2',
          description: 'Weights',
          icon: 'travel',
          color: 3,
          predefined: false,
          archived: false,
        });
        expect(Preferences.set).toHaveBeenCalledTimes(1);
        expect(savedData().categories.at(-1).name).toBe('Gym 2');
      });

      it('allows keeping its own name with another case', async () => {
        const store = await loaded(customData());
        expect(await store.updateCategory('custom', { ...input, name: 'GYM' })).toBe(true);
        expect(store.data()?.categories.at(-1)?.name).toBe('GYM');
      });

      it('does not allow the name of another category', async () => {
        const store = await loaded(customData());
        expect(await store.updateCategory('custom', { ...input, name: 'ocio' })).toBe(false);
        expect(store.data()?.categories.at(-1)?.name).toBe('Gym');
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does not allow the name of an archived category', async () => {
        const data = customData();
        data.categories[3].archived = true;
        data.shortcuts = data.shortcuts.filter((id) => id !== 'leisure');
        const store = await loaded(data);
        expect(await store.updateCategory('custom', { ...input, name: 'Ocio' })).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('works with predefined categories', async () => {
        const store = await loaded();
        expect(await store.updateCategory('housing', { ...input, name: 'Home' })).toBe(true);
        const housing = store.data()?.categories.find((c) => c.id === 'housing');
        expect(housing).toMatchObject({ name: 'Home', predefined: true });
      });

      it('returns false for an unknown category', async () => {
        const store = await loaded();
        expect(await store.updateCategory('nope', input)).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('writes a new limit in the current month', async () => {
        const store = await loaded(customData());
        expect(
          await store.updateCategory('custom', { ...input, name: 'Gym', limitCents: 3000 }),
        ).toBe(true);
        expect(store.data()?.limits).toEqual([
          { categoryId: 'custom', month: '2026-12', amountCents: 3000 },
        ]);
      });

      it('writes null in the current month when removing an inherited limit', async () => {
        const data = customData();
        data.limits = [{ categoryId: 'custom', month: '2026-10', amountCents: 3000 }];
        const store = await loaded(data);
        expect(
          await store.updateCategory('custom', { ...input, name: 'Gym', limitCents: null }),
        ).toBe(true);
        expect(store.data()?.limits).toEqual([
          { categoryId: 'custom', month: '2026-10', amountCents: 3000 },
          { categoryId: 'custom', month: '2026-12', amountCents: null },
        ]);
        expect(savedData().limits[1]).toEqual({
          categoryId: 'custom',
          month: '2026-12',
          amount: null,
        });
      });

      it('does not add a limit entry when the limit is the same', async () => {
        const data = customData();
        data.limits = [{ categoryId: 'custom', month: '2026-10', amountCents: 3000 }];
        const store = await loaded(data);
        expect(
          await store.updateCategory('custom', { ...input, name: 'Gym', limitCents: 3000 }),
        ).toBe(true);
        expect(store.data()?.limits).toEqual([
          { categoryId: 'custom', month: '2026-10', amountCents: 3000 },
        ]);
      });

      it('does not add a limit entry when there is no limit and none is given', async () => {
        const store = await loaded(customData());
        expect(
          await store.updateCategory('custom', { ...input, name: 'Gym', limitCents: null }),
        ).toBe(true);
        expect(store.data()?.limits).toEqual([]);
      });

      it('replaces the entry of the current month', async () => {
        const data = customData();
        data.limits = [{ categoryId: 'custom', month: '2026-12', amountCents: 3000 }];
        const store = await loaded(data);
        expect(
          await store.updateCategory('custom', { ...input, name: 'Gym', limitCents: 4000 }),
        ).toBe(true);
        expect(store.data()?.limits).toEqual([
          { categoryId: 'custom', month: '2026-12', amountCents: 4000 },
        ]);
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.updateCategory('custom', input)).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded(customData());
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.updateCategory('custom', { ...input, name: 'Gym 2' })).rejects.toThrow(
          'disk full',
        );
        expect(store.data()).toBe(before);
      });
    });

    describe('archiveCategory and unarchiveCategory', () => {
      it('archives a category and removes its shortcut', async () => {
        const store = await loaded();
        expect(await store.archiveCategory('groceries')).toBe(true);
        expect(store.data()?.categories.find((c) => c.id === 'groceries')?.archived).toBe(true);
        expect(store.data()?.shortcuts).toEqual(['housing', 'transport', 'leisure', 'sporadic']);
        expect(savedData().shortcuts).toEqual(['housing', 'transport', 'leisure', 'sporadic']);
      });

      it('keeps the limits when archiving', async () => {
        const data = createDefaultData();
        data.limits = [{ categoryId: 'housing', month: '2026-10', amountCents: 100 }];
        const store = await loaded(data);
        await store.archiveCategory('housing');
        expect(store.data()?.limits).toEqual(data.limits);
      });

      it('unarchives without restoring the shortcut', async () => {
        const store = await loaded();
        await store.archiveCategory('groceries');
        expect(await store.unarchiveCategory('groceries')).toBe(true);
        expect(store.data()?.categories.find((c) => c.id === 'groceries')?.archived).toBe(false);
        expect(store.data()?.shortcuts).not.toContain('groceries');
        expect(Preferences.set).toHaveBeenCalledTimes(2);
      });

      it('returns false for unknown or already archived categories', async () => {
        const store = await loaded();
        expect(await store.archiveCategory('nope')).toBe(false);
        expect(await store.unarchiveCategory('nope')).toBe(false);
        expect(await store.unarchiveCategory('housing')).toBe(false);
        await store.archiveCategory('housing');
        vi.mocked(Preferences.set).mockClear();
        expect(await store.archiveCategory('housing')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.archiveCategory('housing')).toBe(false);
        expect(await store.unarchiveCategory('housing')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded();
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.archiveCategory('housing')).rejects.toThrow('disk full');
        expect(store.data()).toBe(before);
      });
    });

    describe('deleteAllExpenses and resetAll', () => {
      it('deleteAllExpenses empties the expenses and keeps the rest', async () => {
        const store = await loaded();
        const before = store.data()!;
        expect(await store.deleteAllExpenses()).toBe(true);
        expect(store.data()!.expenses).toEqual([]);
        expect(store.data()!.categories).toEqual(before.categories);
        expect(store.data()!.settings).toEqual(before.settings);
      });

      it('resetAll goes back to the default data, welcome included', async () => {
        const store = await loaded();
        await store.completeWelcome('Ana');
        expect(await store.resetAll()).toBe(true);
        expect(store.data()).toEqual(createDefaultData());
      });
    });

    describe('deleteCategory', () => {
      it('deletes a custom category with its limits and shortcut', async () => {
        const data = customData();
        data.shortcuts = ['custom', 'housing'];
        data.limits = [
          { categoryId: 'custom', month: '2026-10', amountCents: 3000 },
          { categoryId: 'custom', month: '2026-11', amountCents: null },
          { categoryId: 'housing', month: '2026-10', amountCents: 500 },
        ];
        const store = await loaded(data);
        expect(await store.deleteCategory('custom')).toBe(true);
        expect(store.data()?.categories.some((c) => c.id === 'custom')).toBe(false);
        expect(store.data()?.shortcuts).toEqual(['housing']);
        expect(store.data()?.limits).toEqual([
          { categoryId: 'housing', month: '2026-10', amountCents: 500 },
        ]);
        expect(savedData().categories.some((c: { id: string }) => c.id === 'custom')).toBe(false);
      });

      it('does not delete a predefined category', async () => {
        const store = await loaded();
        expect(await store.deleteCategory('housing')).toBe(false);
        expect(store.data()?.categories).toHaveLength(5);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does not delete a category with expenses', async () => {
        const data = customData();
        data.expenses = [
          { id: 'e1', categoryId: 'custom', title: 'Fee', amountCents: 1000, date: '2026-12-01' },
        ];
        const store = await loaded(data);
        expect(await store.deleteCategory('custom')).toBe(false);
        expect(store.data()?.categories.some((c) => c.id === 'custom')).toBe(true);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('returns false for an unknown category', async () => {
        const store = await loaded();
        expect(await store.deleteCategory('nope')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.deleteCategory('custom')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded(customData());
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.deleteCategory('custom')).rejects.toThrow('disk full');
        expect(store.data()).toBe(before);
      });
    });

    describe('shortcuts', () => {
      function withShortcuts(ids: string[]): AppData {
        const data = customData();
        data.shortcuts = ids;
        return data;
      }

      it('adds a shortcut at the end', async () => {
        const store = await loaded(withShortcuts(['housing']));
        expect(await store.addShortcut('custom')).toBe(true);
        expect(store.data()?.shortcuts).toEqual(['housing', 'custom']);
        expect(savedData().shortcuts).toEqual(['housing', 'custom']);
      });

      it('does not add a duplicate, unknown, archived or a sixth shortcut', async () => {
        const archived = withShortcuts(['housing']);
        archived.categories[4].archived = true;
        const storeArchived = await loaded(archived);
        expect(await storeArchived.addShortcut('sporadic')).toBe(false);
        expect(await storeArchived.addShortcut('housing')).toBe(false);
        expect(await storeArchived.addShortcut('nope')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does not add a sixth shortcut', async () => {
        const store = await loaded(customData());
        expect(await store.addShortcut('custom')).toBe(false);
        expect(store.data()?.shortcuts).toHaveLength(5);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('removes a shortcut', async () => {
        const store = await loaded();
        expect(await store.removeShortcut('transport')).toBe(true);
        expect(store.data()?.shortcuts).toEqual(['housing', 'groceries', 'leisure', 'sporadic']);
        expect(savedData().shortcuts).toEqual(['housing', 'groceries', 'leisure', 'sporadic']);
      });

      it('does not remove a shortcut that is not there', async () => {
        const store = await loaded(withShortcuts(['housing']));
        expect(await store.removeShortcut('custom')).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('moves a shortcut forward and backward', async () => {
        const store = await loaded();
        expect(await store.moveShortcut(0, 2)).toBe(true);
        expect(store.data()?.shortcuts).toEqual([
          'groceries',
          'transport',
          'housing',
          'leisure',
          'sporadic',
        ]);
        expect(await store.moveShortcut(4, 1)).toBe(true);
        expect(store.data()?.shortcuts).toEqual([
          'groceries',
          'sporadic',
          'transport',
          'housing',
          'leisure',
        ]);
        expect(savedData().shortcuts).toEqual([
          'groceries',
          'sporadic',
          'transport',
          'housing',
          'leisure',
        ]);
      });

      it.each([
        [-1, 2],
        [0, 5],
        [5, 0],
        [0, -1],
        [0.5, 1],
      ])('does not move from %s to %s', async (from, to) => {
        const store = await loaded();
        expect(await store.moveShortcut(from, to)).toBe(false);
        expect(store.data()?.shortcuts).toEqual(createDefaultData().shortcuts);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('does nothing without data', async () => {
        const store = TestBed.inject(DataStore);
        expect(await store.addShortcut('housing')).toBe(false);
        expect(await store.removeShortcut('housing')).toBe(false);
        expect(await store.moveShortcut(0, 1)).toBe(false);
        expect(Preferences.set).not.toHaveBeenCalled();
      });

      it('keeps the data when writing fails', async () => {
        const store = await loaded();
        const before = store.data();
        vi.mocked(Preferences.set).mockRejectedValue(new Error('disk full'));
        await expect(store.removeShortcut('housing')).rejects.toThrow('disk full');
        await expect(store.moveShortcut(0, 1)).rejects.toThrow('disk full');
        expect(store.data()).toBe(before);
      });
    });
  });

  it('goes to error when reading fails, without writing', async () => {
    vi.mocked(Preferences.get).mockRejectedValue(new Error('boom'));
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(store.status()).toBe('error');
    expect(Preferences.set).not.toHaveBeenCalled();
  });
});
