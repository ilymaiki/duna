import type { Category } from '../../../../data/models';
import type { ExpenseInput } from '../../../../data/expenses/expenses';
import { parseAmountInput } from '../../../../data/values/money/amount';
import { isValidIsoDate } from '../../../../data/values/dates/date';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from '../../../../data/values/text/name';

export interface ExpenseFormValues {
  amount: string;
  categoryId: string | null;
  title: string;
  date: string;
  description: string;
}

export interface ExpenseFormValidation {
  amountError: string | null;
  categoryError: string | null;
  titleError: string | null;
  dateError: string | null;
  descriptionError: string | null;
  valid: boolean;
  input: ExpenseInput | null;
}

export function validateExpenseForm(
  values: ExpenseFormValues,
  categories: Category[],
  today: string,
): ExpenseFormValidation {
  const amountText = values.amount.trim();
  const amountCents = amountText === '' ? null : parseAmountInput(amountText);
  let amountError: string | null = null;
  if (amountText === '') {
    amountError = 'Escribe un importe';
  } else if (amountCents === null || amountCents === 0) {
    amountError = 'Importe no válido';
  }

  const category = categories.find((item) => item.id === values.categoryId);
  const categoryError = category === undefined || category.archived ? 'Elige una categoría' : null;

  const title = values.title.trim().replace(/\s+/g, ' ');
  let titleError: string | null = null;
  if (title === '') {
    titleError = 'Escribe un título';
  } else if (Array.from(title).length > MAX_TITLE_LENGTH) {
    titleError = `Máximo ${MAX_TITLE_LENGTH} caracteres`;
  }

  let dateError: string | null = null;
  if (!isValidIsoDate(values.date)) {
    dateError = 'Fecha no válida';
  } else if (values.date > today) {
    dateError = 'La fecha no puede ser posterior a hoy';
  }

  const description = values.description.trim();
  const descriptionError =
    Array.from(description).length > MAX_DESCRIPTION_LENGTH
      ? `Máximo ${MAX_DESCRIPTION_LENGTH} caracteres`
      : null;

  const valid =
    amountError === null &&
    categoryError === null &&
    titleError === null &&
    dateError === null &&
    descriptionError === null;

  const input: ExpenseInput | null =
    valid && category !== undefined && amountCents !== null
      ? { categoryId: category.id, title, amountCents, date: values.date, description }
      : null;

  return { amountError, categoryError, titleError, dateError, descriptionError, valid, input };
}
