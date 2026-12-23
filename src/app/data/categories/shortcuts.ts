import { MAX_SHORTCUTS, type AppData, type Category } from '../models';

const DEFAULT_SHORTCUT_IDS: readonly string[] = [
  'housing',
  'groceries',
  'transport',
  'leisure',
  'sporadic',
];

export function defaultShortcuts(categories: readonly Category[]): string[] {
  return DEFAULT_SHORTCUT_IDS.filter((id) =>
    categories.some((category) => category.id === id && !category.archived),
  );
}

export function cleanShortcuts(ids: readonly string[], categories: readonly Category[]): string[] {
  const result: string[] = [];
  for (const id of ids) {
    if (result.includes(id)) {
      continue;
    }
    const category = categories.find((candidate) => candidate.id === id);
    if (category === undefined || category.archived) {
      continue;
    }
    result.push(id);
  }
  return result.slice(0, MAX_SHORTCUTS);
}

export function addShortcut(data: AppData, id: string): AppData | null {
  const category = data.categories.find((c) => c.id === id);
  if (
    category === undefined ||
    category.archived ||
    data.shortcuts.includes(id) ||
    data.shortcuts.length >= MAX_SHORTCUTS
  ) {
    return null;
  }
  return { ...data, shortcuts: [...data.shortcuts, id] };
}

export function removeShortcut(data: AppData, id: string): AppData | null {
  if (!data.shortcuts.includes(id)) {
    return null;
  }
  return { ...data, shortcuts: data.shortcuts.filter((shortcut) => shortcut !== id) };
}

export function moveShortcut(data: AppData, from: number, to: number): AppData | null {
  const last = data.shortcuts.length - 1;
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from > last ||
    to > last
  ) {
    return null;
  }
  const shortcuts = [...data.shortcuts];
  const [moved] = shortcuts.splice(from, 1);
  shortcuts.splice(to, 0, moved);
  return { ...data, shortcuts };
}
