import { CATEGORY_ICONS, type CategoryIcon } from '../../shared/icon/icons';
import { MAX_SHORTCUTS, type AppData, type Category, type CategoryColor } from '../models';
import { isCategoryColor, PRESET_COLORS } from '../values/color/color';
import { monthKey } from '../values/dates/month';
import {
  MAX_CATEGORY_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  normalizeName,
} from '../values/text/name';
import { setLimitForMonth } from './limits';

export interface CategoryInput {
  name: string;
  description: string;
  icon: CategoryIcon;
  color: CategoryColor;
  limitCents: number | null;
}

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

export function cleanCategoryInput(
  input: CategoryInput,
  categories: Category[],
  exceptId?: string,
): CategoryInput | null {
  const name = normalizeName(input.name, MAX_CATEGORY_NAME_LENGTH);
  const description = input.description.trim();
  if (
    name === null ||
    Array.from(description).length > MAX_DESCRIPTION_LENGTH ||
    isCategoryNameTaken(name, categories, exceptId) ||
    !CATEGORY_ICONS.includes(input.icon) ||
    !isCategoryColor(input.color) ||
    (input.limitCents !== null && (!Number.isSafeInteger(input.limitCents) || input.limitCents < 0))
  ) {
    return null;
  }
  return { ...input, name, description };
}

export function createCategory(
  data: AppData,
  input: CategoryInput,
  { id, today, addShortcut }: { id: string; today: Date; addShortcut: boolean },
): AppData | null {
  const clean = cleanCategoryInput(input, data.categories);
  if (clean === null) {
    return null;
  }
  const category: Category = {
    id,
    name: clean.name,
    description: clean.description,
    predefined: false,
    archived: false,
    icon: clean.icon,
    color: clean.color,
  };
  const canAddShortcut = addShortcut && data.shortcuts.length < MAX_SHORTCUTS;
  return {
    ...data,
    categories: [...data.categories, category],
    shortcuts: canAddShortcut ? [...data.shortcuts, id] : data.shortcuts,
    limits:
      clean.limitCents === null
        ? data.limits
        : setLimitForMonth(
            data.limits,
            id,
            monthKey(today, data.settings.monthStartDay),
            clean.limitCents,
          ),
  };
}

export function updateCategory(
  data: AppData,
  id: string,
  input: CategoryInput,
  today: Date,
): AppData | null {
  if (!data.categories.some((c) => c.id === id)) {
    return null;
  }
  const clean = cleanCategoryInput(input, data.categories, id);
  if (clean === null) {
    return null;
  }
  return {
    ...data,
    categories: data.categories.map((c) =>
      c.id === id
        ? {
            ...c,
            name: clean.name,
            description: clean.description,
            icon: clean.icon,
            color: clean.color,
          }
        : c,
    ),
    limits: setLimitForMonth(
      data.limits,
      id,
      monthKey(today, data.settings.monthStartDay),
      clean.limitCents,
    ),
  };
}

export function archiveCategory(data: AppData, id: string): AppData | null {
  const category = data.categories.find((c) => c.id === id);
  if (category === undefined || category.archived) {
    return null;
  }
  return {
    ...data,
    categories: data.categories.map((c) => (c.id === id ? { ...c, archived: true } : c)),
    shortcuts: data.shortcuts.filter((shortcut) => shortcut !== id),
  };
}

export function unarchiveCategory(data: AppData, id: string): AppData | null {
  const category = data.categories.find((c) => c.id === id);
  if (category === undefined || !category.archived) {
    return null;
  }
  return {
    ...data,
    categories: data.categories.map((c) => (c.id === id ? { ...c, archived: false } : c)),
  };
}

export function deleteCategory(data: AppData, id: string): AppData | null {
  if (!canDeleteCategory(data, id)) {
    return null;
  }
  return {
    ...data,
    categories: data.categories.filter((c) => c.id !== id),
    shortcuts: data.shortcuts.filter((shortcut) => shortcut !== id),
    limits: data.limits.filter((l) => l.categoryId !== id),
  };
}
