import type { Category } from '../../../../data/models';
import { validateCategoryForm } from './category-form-validation';

const categories: Category[] = [
  {
    id: 'a',
    name: 'Ocio',
    description: '',
    predefined: false,
    archived: false,
    icon: 'leisure',
    color: 1,
  },
  {
    id: 'b',
    name: 'Vivienda',
    description: '',
    predefined: false,
    archived: true,
    icon: 'home',
    color: 2,
  },
];

describe('validateCategoryForm', () => {
  it('accepts a new name and an empty limit', () => {
    const result = validateCategoryForm({ name: ' Café  solo ', limit: '' }, categories);
    expect(result).toEqual({
      nameError: null,
      limitError: null,
      descriptionError: null,
      name: 'Café solo',
      limitCents: null,
      valid: true,
    });
  });

  it('rejects an empty name', () => {
    expect(validateCategoryForm({ name: '   ', limit: '' }, categories).nameError).toBe(
      'Escribe un nombre',
    );
  });

  it('rejects a name longer than 12 characters but accepts exactly 12', () => {
    expect(validateCategoryForm({ name: 'a'.repeat(13), limit: '' }, categories).nameError).toBe(
      'Máximo 12 caracteres',
    );
    expect(validateCategoryForm({ name: 'a'.repeat(12), limit: '' }, categories).valid).toBe(true);
  });

  it('rejects a description longer than 50 characters but accepts exactly 50', () => {
    const values = { name: 'X', limit: '' };
    expect(
      validateCategoryForm({ ...values, description: 'a'.repeat(51) }, categories).descriptionError,
    ).toBe('Máximo 50 caracteres');
    expect(validateCategoryForm({ ...values, description: 'a'.repeat(50) }, categories).valid).toBe(
      true,
    );
  });

  it('rejects a repeated name without caring about case or accents, archived included', () => {
    const message = 'Ya existe una categoría con ese nombre';
    expect(validateCategoryForm({ name: 'ocio', limit: '' }, categories).nameError).toBe(message);
    expect(validateCategoryForm({ name: 'VIVIÉNDA', limit: '' }, categories).nameError).toBe(
      message,
    );
    expect(validateCategoryForm({ name: 'Vivienda', limit: '' }, categories).valid).toBe(false);
  });

  it('lets a category keep its own name', () => {
    expect(validateCategoryForm({ name: 'Ocio', limit: '' }, categories, 'a').valid).toBe(true);
    expect(validateCategoryForm({ name: 'Ocio', limit: '' }, categories, 'b').valid).toBe(false);
  });

  it('parses the limit into cents with comma or dot, and 0 is valid', () => {
    expect(validateCategoryForm({ name: 'X', limit: '100,5' }, categories).limitCents).toBe(10050);
    expect(validateCategoryForm({ name: 'X', limit: '100.50' }, categories).limitCents).toBe(10050);
    const zero = validateCategoryForm({ name: 'X', limit: '0' }, categories);
    expect(zero.limitCents).toBe(0);
    expect(zero.valid).toBe(true);
  });

  it('rejects a limit that is not an amount', () => {
    for (const limit of ['abc', '-5', '1,234', '1,', '1 000', '1e3']) {
      const result = validateCategoryForm({ name: 'X', limit }, categories);
      expect(result.limitError).toBe('Importe no válido');
      expect(result.limitCents).toBeNull();
      expect(result.valid).toBe(false);
    }
  });

  it('reports both errors at once', () => {
    const result = validateCategoryForm({ name: '', limit: 'x' }, categories);
    expect(result.nameError).not.toBeNull();
    expect(result.limitError).not.toBeNull();
  });
});
