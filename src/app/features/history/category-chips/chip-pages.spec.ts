import { chipPageCount, chipPageOf, clampChipPage } from './chip-pages';

describe('chip pages', () => {
  it('counts pages of 5, with at least one', () => {
    expect(chipPageCount(0)).toBe(1);
    expect(chipPageCount(5)).toBe(1);
    expect(chipPageCount(6)).toBe(2);
    expect(chipPageCount(11)).toBe(3);
  });

  it('finds the page of an index', () => {
    expect(chipPageOf(0)).toBe(0);
    expect(chipPageOf(4)).toBe(0);
    expect(chipPageOf(5)).toBe(1);
    expect(chipPageOf(-1)).toBe(0);
  });

  it('keeps a page inside the range', () => {
    expect(clampChipPage(5, 6)).toBe(1);
    expect(clampChipPage(-2, 6)).toBe(0);
    expect(clampChipPage(1, 6)).toBe(1);
  });
});
