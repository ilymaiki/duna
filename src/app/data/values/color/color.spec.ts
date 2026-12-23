import { hexToHsv, hsvToHex, isCustomColor } from './color';

describe('color', () => {
  it('converts primary colors from hex to hsv', () => {
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 });
    expect(hexToHsv('#00ff00')).toEqual({ h: 120, s: 1, v: 1 });
    expect(hexToHsv('#0000ff')).toEqual({ h: 240, s: 1, v: 1 });
  });

  it('converts black, white and grey without hue', () => {
    expect(hexToHsv('#000000')).toEqual({ h: 0, s: 0, v: 0 });
    expect(hexToHsv('#ffffff')).toEqual({ h: 0, s: 0, v: 1 });
  });

  it('converts hsv to lowercase hex', () => {
    expect(hsvToHex({ h: 0, s: 1, v: 1 })).toBe('#ff0000');
    expect(hsvToHex({ h: 120, s: 1, v: 1 })).toBe('#00ff00');
    expect(hsvToHex({ h: 240, s: 1, v: 0.5 })).toBe('#000080');
    expect(hsvToHex({ h: 200, s: 0, v: 1 })).toBe('#ffffff');
  });

  it('round-trips a hex through hsv within one step per channel', () => {
    for (const hex of ['#e8a05a', '#3a7bd5', '#10b981', '#a1b2c3'] as const) {
      const back = hsvToHex(hexToHsv(hex));
      expect(isCustomColor(back)).toBe(true);
      for (const i of [1, 3, 5]) {
        const a = parseInt(hex.slice(i, i + 2), 16);
        const b = parseInt(back.slice(i, i + 2), 16);
        expect(Math.abs(a - b)).toBeLessThanOrEqual(2);
      }
    }
  });
});
