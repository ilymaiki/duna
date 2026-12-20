import { parseAmountInput } from '../../../data/values/amount';
import { isCategoryNameTaken } from '../../../data/categories/categories';
import type { Category } from '../../../data/models';
import { MAX_NAME_LENGTH } from '../../../data/values/name';

export interface CategoryFormValues {
  name: string;
  limit: string;
}

export interface CategoryFormValidation {
  nameError: string | null;
  limitError: string | null;
  name: string;
  limitCents: number | null;
  valid: boolean;
}

export function validateCategoryForm(
  values: CategoryFormValues,
  categories: Category[],
  exceptId?: string,
): CategoryFormValidation {
  const name = values.name.trim().replace(/\s+/g, ' ');
  let nameError: string | null = null;
  if (name === '') {
    nameError = 'Escribe un nombre';
  } else if (Array.from(name).length > MAX_NAME_LENGTH) {
    nameError = `Máximo ${MAX_NAME_LENGTH} caracteres`;
  } else if (isCategoryNameTaken(name, categories, exceptId)) {
    nameError = 'Ya existe una categoría con ese nombre';
  }

  const limitText = values.limit.trim();
  const limitCents = limitText === '' ? null : parseAmountInput(limitText);
  const limitError = limitText !== '' && limitCents === null ? 'Importe no válido' : null;

  return {
    nameError,
    limitError,
    name,
    limitCents,
    valid: nameError === null && limitError === null,
  };
}
