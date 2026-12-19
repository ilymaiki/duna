import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { createDefaultData } from './default-data';
import { DataStore } from './data-store';
import { serializeData } from './stored-data';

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
    expect(JSON.parse(vi.mocked(Preferences.set).mock.calls[1][0].value).settings.reduceMotion).toBe(
      false,
    );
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
    expect(JSON.parse(vi.mocked(Preferences.set).mock.calls[0][0].value).settings.welcomed).toBe(true);
  });

  it('goes to error when reading fails, without writing', async () => {
    vi.mocked(Preferences.get).mockRejectedValue(new Error('boom'));
    const store = TestBed.inject(DataStore);
    await store.load();
    expect(store.status()).toBe('error');
    expect(Preferences.set).not.toHaveBeenCalled();
  });
});
