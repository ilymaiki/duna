import { PRESET_COLORS } from '../values/color';
import type { AppData, Category, CategoryColor, Limit } from '../models';
import { limitFor } from '../values/month';

const COLORS: CategoryColor[] = [...PRESET_COLORS];

export function categoryNameKey(name: string): string {
  return name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

export function isCategoryNameTaken(
  name: string,
  categories: Category[],
  exceptId?: string,
): boolean {
  const key = categoryNameKey(name);
  return categories.some((c) => c.id !== exceptId && categoryNameKey(c.name) === key);
}

export function firstFreeColor(categories: Category[]): CategoryColor {
  const used = new Set(categories.filter((c) => !c.archived).map((c) => c.color));
  return COLORS.find((color) => !used.has(color)) ?? 1;
}

export function canDeleteCategory(data: AppData, id: string): boolean {
  const category = data.categories.find((c) => c.id === id);
  if (category === undefined || category.predefined) return false;
  return !data.expenses.some((e) => e.categoryId === id);
}

export function setLimitForMonth(
  limits: Limit[],
  categoryId: string,
  month: string,
  amountCents: number | null,
): Limit[] {
  if (limitFor(limits, categoryId, month) === amountCents) return limits;
  const entry: Limit = { categoryId, month, amountCents };
  const index = limits.findIndex((l) => l.categoryId === categoryId && l.month === month);
  if (index === -1) return [...limits, entry];
  return limits.map((l, i) => (i === index ? entry : l));
}
