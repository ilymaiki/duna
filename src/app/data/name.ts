export const MAX_NAME_LENGTH = 30;

export function normalizeName(text: string): string | null {
  const name = text.trim().replace(/\s+/g, ' ');
  if (name === '' || Array.from(name).length > MAX_NAME_LENGTH) {
    return null;
  }
  return name;
}

export function normalizeOptionalName(text: string): string | null {
  return text.trim() === '' ? '' : normalizeName(text);
}
