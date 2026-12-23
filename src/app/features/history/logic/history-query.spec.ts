import { historyQueryParams, parseHistoryQuery } from './history-query';

function params(values: Record<string, string>) {
  return { get: (name: string): string | null => values[name] ?? null };
}

const categories = [{ id: 'food' }, { id: 'home' }];
const today = new Date(2026, 11, 21);

function parse(values: Record<string, string>, startDay = 1, date = today) {
  return parseHistoryQuery(params(values), categories, date, startDay);
}

describe('parseHistoryQuery', () => {
  it('defaults to days without period or category', () => {
    expect(parse({})).toEqual({ view: 'days', period: '', categoryId: null });
  });

  it('ignores an unknown view', () => {
    expect(parse({ view: 'decade' }).view).toBe('days');
  });

  it('ignores the period in days', () => {
    expect(parse({ view: 'days', period: '2026-11' }).period).toBe('');
  });

  it('keeps a valid past week', () => {
    expect(parse({ view: 'week', period: '2026-12-14' }).period).toBe('2026-12-14');
    expect(parse({ view: 'week', period: '2025-01-06' }).period).toBe('2025-01-06');
  });

  it('uses the current week without period', () => {
    expect(parse({ view: 'week' }).period).toBe('2026-12-21');
    expect(parse({ view: 'week' }, 1, new Date(2026, 11, 27)).period).toBe('2026-12-21');
  });

  it('falls back to the current week when invalid, not a Monday or future', () => {
    expect(parse({ view: 'week', period: '2026-12-15' }).period).toBe('2026-12-21');
    expect(parse({ view: 'week', period: 'abc' }).period).toBe('2026-12-21');
    expect(parse({ view: 'week', period: '2026-12-28' }).period).toBe('2026-12-21');
  });

  it('keeps a valid past month', () => {
    expect(parse({ view: 'month', period: '2026-11' }).period).toBe('2026-11');
    expect(parse({ view: 'month', period: '2026-12' }).period).toBe('2026-12');
  });

  it('falls back to the current month when invalid or future', () => {
    expect(parse({ view: 'month' }).period).toBe('2026-12');
    expect(parse({ view: 'month', period: '2026-13' }).period).toBe('2026-12');
    expect(parse({ view: 'month', period: '2026' }).period).toBe('2026-12');
    expect(parse({ view: 'month', period: '2027-01' }).period).toBe('2026-12');
  });

  it('uses the app month with a start day', () => {
    const early = new Date(2027, 0, 10);
    expect(parse({ view: 'month' }, 25, early).period).toBe('2026-12');
    expect(parse({ view: 'month', period: '2027-01' }, 25, early).period).toBe('2026-12');
    expect(parse({ view: 'month', period: '2027-01' }, 25, new Date(2027, 0, 25)).period).toBe(
      '2027-01',
    );
  });

  it('keeps a valid past year', () => {
    expect(parse({ view: 'year', period: '2025' }).period).toBe('2025');
    expect(parse({ view: 'year', period: '2026' }).period).toBe('2026');
  });

  it('falls back to the current year when invalid or future', () => {
    expect(parse({ view: 'year' }).period).toBe('2026');
    expect(parse({ view: 'year', period: '26' }).period).toBe('2026');
    expect(parse({ view: 'year', period: '2027' }).period).toBe('2026');
  });

  it('takes the year of the app month', () => {
    const early = new Date(2027, 0, 10);
    expect(parse({ view: 'year' }, 25, early).period).toBe('2026');
    expect(parse({ view: 'year', period: '2027' }, 25, early).period).toBe('2026');
  });

  it('keeps an existing category', () => {
    expect(parse({ category: 'home' }).categoryId).toBe('home');
  });

  it('ignores an unknown or empty category', () => {
    expect(parse({ category: 'ghost' }).categoryId).toBeNull();
    expect(parse({ category: '' }).categoryId).toBeNull();
  });
});

describe('historyQueryParams', () => {
  it('writes nothing for days without category', () => {
    expect(historyQueryParams({ view: 'days', period: '', categoryId: null })).toEqual({});
  });

  it('writes view and category for days with a category, never the period', () => {
    expect(historyQueryParams({ view: 'days', period: '2026-12', categoryId: 'food' })).toEqual({
      view: 'days',
      category: 'food',
    });
  });

  it('writes view and period for other views', () => {
    expect(historyQueryParams({ view: 'week', period: '2026-12-14', categoryId: null })).toEqual({
      view: 'week',
      period: '2026-12-14',
    });
    expect(historyQueryParams({ view: 'year', period: '2026', categoryId: null })).toEqual({
      view: 'year',
      period: '2026',
    });
  });

  it('writes the category when set', () => {
    expect(historyQueryParams({ view: 'month', period: '2026-11', categoryId: 'home' })).toEqual({
      view: 'month',
      period: '2026-11',
      category: 'home',
    });
  });

  it('round-trips through parseHistoryQuery', () => {
    const state = { view: 'month' as const, period: '2026-11', categoryId: 'food' };
    const written = historyQueryParams(state);
    expect(parse(written)).toEqual(state);
  });

  it('omits an empty period outside days', () => {
    expect(historyQueryParams({ view: 'week', period: '', categoryId: 'food' })).toEqual({
      view: 'week',
      category: 'food',
    });
  });
});
