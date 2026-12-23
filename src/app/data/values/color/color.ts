import type { CategoryColor, CustomColor, PresetColor } from '../../models';

export const PRESET_COLORS: readonly PresetColor[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const HEX = /^#[0-9a-f]{6}$/;

export function isCustomColor(value: unknown): value is CustomColor {
  return typeof value === 'string' && HEX.test(value);
}

export function isCategoryColor(value: unknown): value is CategoryColor {
  return (
    isCustomColor(value) ||
    (typeof value === 'number' && (PRESET_COLORS as readonly number[]).includes(value))
  );
}

export function categoryColorVar(color: CategoryColor): string {
  return typeof color === 'string' ? color : `var(--dn-sys-color-category-${color})`;
}

export interface Hsv {
  readonly h: number;
  readonly s: number;
  readonly v: number;
}

export function hexToHsv(hex: CustomColor): Hsv {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = 0;
  if (delta > 0) {
    if (max === r) {
      h = ((g - b) / delta) % 6;
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
  }
  return { h: Math.round((h * 60 + 360) % 360), s: max === 0 ? 0 : delta / max, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): CustomColor {
  const channel = (n: number): string => {
    const k = (n + h / 60) % 6;
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}` as CustomColor;
}
