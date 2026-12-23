import type { Category } from '../../../data/models';
import { groupCategories } from './category-groups';

function category(id: string, archived = false): Category {
  return {
    id,
    name: id.toUpperCase(),
    description: '',
    predefined: false,
    archived,
    icon: 'other',
    color: 3,
  };
}

describe('groupCategories', () => {
  it('splits active and archived keeping the original order', () => {
    const groups = groupCategories(
      [category('a'), category('b', true), category('c'), category('d', true)],
      [],
    );
    expect(groups.active.map((row) => row.id)).toEqual(['a', 'c']);
    expect(groups.archived.map((row) => row.id)).toEqual(['b', 'd']);
  });

  it('flags the categories that are shortcuts', () => {
    const groups = groupCategories([category('a'), category('b', true)], ['b']);
    expect(groups.active[0].shortcut).toBe(false);
    expect(groups.archived[0].shortcut).toBe(true);
  });

  it('copies name, icon and color', () => {
    const [row] = groupCategories([category('a')], []).active;
    expect(row).toEqual({ id: 'a', name: 'A', icon: 'other', color: 3, shortcut: false });
  });

  it('returns empty groups without categories', () => {
    expect(groupCategories([], [])).toEqual({ active: [], archived: [] });
  });
});
