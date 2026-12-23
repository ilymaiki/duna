import { createDefaultData } from '../../../../data/storage/default-data';
import type { AppData } from '../../../../data/models';
import { periodBreakdown } from './breakdown';

const dates = { start: '2026-12-01', end: '2026-12-31' };

function build(): AppData {
  const data = createDefaultData();
  data.expenses = [
    {
      id: 'a',
      categoryId: data.categories[0].id,
      title: 'a',
      amountCents: 1000,
      date: '2026-12-02',
    },
    {
      id: 'b',
      categoryId: data.categories[1].id,
      title: 'b',
      amountCents: 3000,
      date: '2026-12-31',
    },
    {
      id: 'c',
      categoryId: data.categories[0].id,
      title: 'c',
      amountCents: 500,
      date: '2026-12-01',
    },
    {
      id: 'd',
      categoryId: data.categories[2].id,
      title: 'd',
      amountCents: 9999,
      date: '2026-11-30',
    },
    {
      id: 'e',
      categoryId: data.categories[2].id,
      title: 'e',
      amountCents: 9999,
      date: '2027-01-01',
    },
  ];
  return data;
}

describe('periodBreakdown', () => {
  it('returns nothing without expenses in the period', () => {
    expect(periodBreakdown(createDefaultData(), dates)).toEqual([]);
    expect(periodBreakdown(build(), { start: '2030-01-01', end: '2030-01-31' })).toEqual([]);
  });

  it('sorts categories from highest to lowest and leaves out the ones without spending', () => {
    const data = build();
    const items = periodBreakdown(data, dates);
    expect(items.map((item) => item.category.id)).toEqual([
      data.categories[1].id,
      data.categories[0].id,
    ]);
    expect(items.map((item) => item.totalCents)).toEqual([3000, 1500]);
  });

  it('includes both ends of the dates and excludes the days outside', () => {
    const items = periodBreakdown(build(), dates);
    expect(items.reduce((sum, item) => sum + item.totalCents, 0)).toBe(4500);
  });

  it('computes the share of the period total as a rounded integer', () => {
    const data = createDefaultData();
    data.expenses = [
      {
        id: 'a',
        categoryId: data.categories[0].id,
        title: 'a',
        amountCents: 100,
        date: '2026-12-02',
      },
      {
        id: 'b',
        categoryId: data.categories[1].id,
        title: 'b',
        amountCents: 200,
        date: '2026-12-02',
      },
    ];
    expect(periodBreakdown(data, dates).map((item) => item.percent)).toEqual([67, 33]);
  });

  it('gives 100 to a single category', () => {
    const data = createDefaultData();
    data.expenses = [
      {
        id: 'a',
        categoryId: data.categories[0].id,
        title: 'a',
        amountCents: 7,
        date: '2026-12-02',
      },
    ];
    expect(periodBreakdown(data, dates)[0].percent).toBe(100);
  });

  it('has no limit information without a month', () => {
    const data = build();
    data.limits = [{ categoryId: data.categories[0].id, month: '2026-12', amountCents: 2000 }];
    for (const item of periodBreakdown(data, dates)) {
      expect(item.limitCents).toBeNull();
      expect(item.limitPercent).toBeNull();
      expect(item.status).toBeNull();
    }
  });

  it('adds the limit of the month with its percent and status', () => {
    const data = build();
    data.limits = [
      { categoryId: data.categories[0].id, month: '2026-12', amountCents: 1600 },
      { categoryId: data.categories[1].id, month: '2026-12', amountCents: 2000 },
    ];
    const [second, first] = periodBreakdown(data, dates, '2026-12');
    expect(second).toMatchObject({ limitCents: 2000, limitPercent: 150, status: 'danger' });
    expect(first).toMatchObject({ limitCents: 1600, limitPercent: 93, status: 'warning' });
  });

  it('marks success below 80 %', () => {
    const data = build();
    data.limits = [{ categoryId: data.categories[0].id, month: '2026-12', amountCents: 5000 }];
    const item = periodBreakdown(data, dates, '2026-12').find(
      (candidate) => candidate.category.id === data.categories[0].id,
    );
    expect(item).toMatchObject({ limitPercent: 30, status: 'success' });
  });

  it('uses the limit in force for that month and null for no limit', () => {
    const data = build();
    data.limits = [
      { categoryId: data.categories[0].id, month: '2026-10', amountCents: 3000 },
      { categoryId: data.categories[0].id, month: '2026-12', amountCents: null },
      { categoryId: data.categories[1].id, month: '2026-10', amountCents: 6000 },
    ];
    const items = periodBreakdown(data, dates, '2026-12');
    expect(items[0]).toMatchObject({ limitCents: 6000, limitPercent: 50 });
    expect(items[1]).toMatchObject({ limitCents: null, limitPercent: null, status: null });
    const old = periodBreakdown(data, dates, '2026-11');
    expect(old[1]).toMatchObject({ limitCents: 3000, limitPercent: 50 });
  });

  it('includes archived categories', () => {
    const data = build();
    data.categories[0].archived = true;
    expect(periodBreakdown(data, dates).map((item) => item.category.id)).toContain(
      data.categories[0].id,
    );
  });
});
