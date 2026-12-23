import { shortcutCards } from './shortcut-cards';
import type { CategorySummary } from '../../../../data/categories/month-summary';

function summary(id: string): CategorySummary {
  return {
    id,
    name: id,
    icon: 'other',
    color: 1,
    spentCents: 0,
    limitCents: null,
    remainingCents: null,
    percent: null,
    status: null,
  };
}

describe('shortcutCards', () => {
  const categories = [summary('a'), summary('b'), summary('c')];

  it('follows the order of the shortcuts', () => {
    expect(shortcutCards(categories, ['c', 'a']).map((card) => card.id)).toEqual(['c', 'a']);
  });

  it('skips shortcuts without a matching category', () => {
    expect(shortcutCards(categories, ['x', 'b']).map((card) => card.id)).toEqual(['b']);
  });

  it('returns nothing without shortcuts', () => {
    expect(shortcutCards(categories, [])).toEqual([]);
  });

  it('returns nothing without categories', () => {
    expect(shortcutCards([], ['a'])).toEqual([]);
  });
});
