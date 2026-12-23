import { MAX_PERSON_NAME_LENGTH, normalizeName, normalizeOptionalName } from './name';

describe('normalizeName', () => {
  it('trims and collapses inner spaces', () => {
    expect(normalizeName('  Ana   María ')).toBe('Ana María');
    expect(normalizeName('Ana\t\nMaría')).toBe('Ana María');
  });

  it('rejects an empty or blank name', () => {
    expect(normalizeName('')).toBeNull();
    expect(normalizeName('    ')).toBeNull();
  });

  it('accepts exactly the maximum length and rejects one more', () => {
    expect(normalizeName('a'.repeat(MAX_PERSON_NAME_LENGTH))).toBe(
      'a'.repeat(MAX_PERSON_NAME_LENGTH),
    );
    expect(normalizeName('a'.repeat(MAX_PERSON_NAME_LENGTH + 1))).toBeNull();
  });

  it('counts characters, not UTF-16 units', () => {
    expect(normalizeName('🌵'.repeat(MAX_PERSON_NAME_LENGTH))).toBe(
      '🌵'.repeat(MAX_PERSON_NAME_LENGTH),
    );
  });

  it('keeps accents and ñ', () => {
    expect(normalizeName('Íñigo')).toBe('Íñigo');
  });
});

describe('normalizeOptionalName', () => {
  it('gives an empty name for an empty or blank text', () => {
    expect(normalizeOptionalName('')).toBe('');
    expect(normalizeOptionalName('   ')).toBe('');
    expect(normalizeOptionalName('\t\n ')).toBe('');
  });

  it('cleans a name like normalizeName', () => {
    expect(normalizeOptionalName('  Ana   María ')).toBe('Ana María');
    expect(normalizeOptionalName('a'.repeat(MAX_PERSON_NAME_LENGTH))).toBe(
      'a'.repeat(MAX_PERSON_NAME_LENGTH),
    );
  });

  it('rejects a name that is too long', () => {
    expect(normalizeOptionalName('a'.repeat(MAX_PERSON_NAME_LENGTH + 1))).toBeNull();
    expect(normalizeOptionalName(`  ${'a'.repeat(MAX_PERSON_NAME_LENGTH + 1)}  `)).toBeNull();
  });
});
