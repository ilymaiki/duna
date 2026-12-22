// The person's name.
export const MAX_NAME_LENGTH = 30;
export const MAX_TITLE_LENGTH = 25;
export const MAX_CATEGORY_NAME_LENGTH = 12;
// Category and expense descriptions.
export const MAX_DESCRIPTION_LENGTH = 50;

export function normalizeName(text: string, maxLength = MAX_NAME_LENGTH): string | null {
  const name = text.trim().replace(/\s+/g, ' ');
  if (name === '' || Array.from(name).length > maxLength) {
    return null;
  }
  return name;
}

export function normalizeOptionalName(text: string): string | null {
  return text.trim() === '' ? '' : normalizeName(text);
}
