import { createDefaultData } from '../../../../data/storage/default-data';
import { availableForShortcut } from './shortcut-options';

function available(shortcuts: string[], query: string): string[] {
  return availableForShortcut(createDefaultData().categories, shortcuts, query).map(
    (category) => category.name,
  );
}

describe('availableForShortcut', () => {
  it('keeps the order of the JSON and leaves out the shortcuts already chosen', () => {
    expect(available(['leisure', 'housing'], '')).toEqual([
      'Supermercado',
      'Transporte',
      'Esporádicos',
    ]);
  });

  it('leaves out archived categories', () => {
    const data = createDefaultData();
    data.categories.find((category) => category.id === 'transport')!.archived = true;
    expect(availableForShortcut(data.categories, [], '').map((category) => category.name)).toEqual([
      'Piso',
      'Supermercado',
      'Ocio',
      'Esporádicos',
    ]);
  });

  it('ignores case and accents in the query', () => {
    expect(available([], 'ESPORADICOS')).toEqual(['Esporádicos']);
    expect(available([], 'PÍSO')).toEqual(['Piso']);
  });

  it('returns every available category with an empty or blank query', () => {
    expect(available([], '').length).toBe(5);
    expect(available([], '   ').length).toBe(5);
  });

  it('ignores surrounding spaces in the query', () => {
    expect(available([], '  ocio  ')).toEqual(['Ocio']);
  });

  it('returns nothing when no category matches', () => {
    expect(available([], 'zzz')).toEqual([]);
  });
});
