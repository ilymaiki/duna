import type { Category, Expense } from '../../../../data/models';
import { buildBars } from './bars';

function category(id: string, color: Category['color']): Category {
  return {
    id,
    name: id,
    description: '',
    predefined: false,
    archived: false,
    icon: 'food',
    color,
  };
}

function expense(categoryId: string, date: string, amountCents: number): Expense {
  return { id: `${categoryId}-${date}-${amountCents}`, categoryId, title: 't', amountCents, date };
}

const categories = [category('food', 1), category('fun', '#aabbcc')];
const options = { currency: 'EUR' as const, moneyFormat: 'comma' as const, today: '2026-12-21' };

describe('buildBars', () => {
  it('builds seven week bars across a month boundary with their labels', () => {
    const bars = buildBars(
      'week',
      '2026-12-28',
      [expense('food', '2026-12-31', 1000), expense('food', '2027-01-02', 250)],
      categories,
      1,
      options,
    );
    expect(bars.map((bar) => bar.key)).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
    expect(bars.map((bar) => bar.label).join('')).toBe('LMXJVSD');
    expect(bars[3].totalCents).toBe(1000);
    expect(bars[5].totalCents).toBe(250);
    expect(bars[0].totalCents).toBe(0);
  });

  it('writes the aria label with the day and the formatted amount', () => {
    const bars = buildBars(
      'week',
      '2026-12-14',
      [expense('food', '2026-12-14', 3050)],
      categories,
      1,
      options,
    );
    expect(bars[0].ariaLabel).toBe('lun 14 dic: 30,50 €');
    expect(bars[1].ariaLabel).toBe('mar 15 dic: 0,00 €');
    expect(bars[0].segments).toEqual([
      { categoryId: 'food', color: 'var(--dn-sys-color-category-1)', cents: 3050 },
    ]);
  });

  it('builds one bar per day of the app month with a start day of 25', () => {
    const bars = buildBars(
      'month',
      '2026-12',
      [expense('food', '2026-12-25', 100), expense('food', '2027-01-24', 200)],
      categories,
      25,
      options,
    );
    expect(bars).toHaveLength(31);
    expect(bars[0].key).toBe('2026-12-25');
    expect(bars[30].key).toBe('2027-01-24');
    expect(bars[0].totalCents).toBe(100);
    expect(bars[30].totalCents).toBe(200);
  });

  it('labels only the first bar and days 1, 5, 10, 15, 20 and 25', () => {
    const bars = buildBars('month', '2026-12', [], categories, 25, options);
    const labeled = bars.filter((bar) => bar.label !== '').map((bar) => [bar.key, bar.label]);
    expect(labeled).toEqual([
      ['2026-12-25', '25'],
      ['2027-01-01', '1'],
      ['2027-01-05', '5'],
      ['2027-01-10', '10'],
      ['2027-01-15', '15'],
      ['2027-01-20', '20'],
    ]);
  });

  it('labels a natural month from the first bar', () => {
    const bars = buildBars('month', '2026-12', [], categories, 1, options);
    expect(bars.filter((bar) => bar.label !== '').map((bar) => bar.label)).toEqual([
      '1',
      '5',
      '10',
      '15',
      '20',
      '25',
    ]);
  });

  it('builds twelve year bars that sum the app month', () => {
    const bars = buildBars(
      'year',
      '2026',
      [expense('food', '2026-02-24', 100), expense('food', '2026-02-25', 400)],
      categories,
      25,
      options,
    );
    expect(bars.map((bar) => bar.key)).toEqual([
      '2026-01',
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
      '2026-06',
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    expect(bars.map((bar) => bar.label).join('')).toBe('EFMAMJJASOND');
    expect(bars[0].totalCents).toBe(100);
    expect(bars[1].totalCents).toBe(400);
    expect(bars[1].ariaLabel).toBe('Febrero 2026: 4,00 €');
  });

  it('stacks segments in category order and skips empty ones', () => {
    const bars = buildBars(
      'week',
      '2026-12-14',
      [
        expense('fun', '2026-12-14', 500),
        expense('food', '2026-12-14', 300),
        expense('food', '2026-12-14', 200),
      ],
      [...categories, category('empty', 3)],
      1,
      options,
    );
    expect(bars[0].segments).toEqual([
      { categoryId: 'food', color: 'var(--dn-sys-color-category-1)', cents: 500 },
      { categoryId: 'fun', color: '#aabbcc', cents: 500 },
    ]);
    expect(bars[0].totalCents).toBe(1000);
  });

  it('keeps a single segment and ignores other categories when filtered', () => {
    const bars = buildBars(
      'week',
      '2026-12-14',
      [expense('food', '2026-12-14', 300), expense('fun', '2026-12-14', 500)],
      categories,
      1,
      { ...options, categoryId: 'fun' },
    );
    expect(bars[0].segments).toEqual([{ categoryId: 'fun', color: '#aabbcc', cents: 500 }]);
    expect(bars[0].totalCents).toBe(500);
    expect(bars[1].segments).toEqual([]);
  });
});
