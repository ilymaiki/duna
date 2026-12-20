import type { Category } from '../../../data/models';
import { validateExpenseForm } from './expense-form-validation';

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

const base = {
  amount: '30,5',
  categoryId: 'a' as string | null,
  title: 'Cine',
  date: '2026-12-20',
  description: '',
};

const today = '2026-12-20';

function validate(changes: Partial<typeof base>) {
  return validateExpenseForm({ ...base, ...changes }, categories, today);
}

describe('validateExpenseForm', () => {
  it('builds the input for a valid form', () => {
    const result = validate({ title: ' Cine  noche ', description: ' Con amigos ' });
    expect(result.valid).toBe(true);
    expect(result.input).toEqual({
      categoryId: 'a',
      title: 'Cine noche',
      amountCents: 3050,
      date: '2026-12-20',
      description: 'Con amigos',
    });
  });

  it('rejects an empty amount', () => {
    const result = validate({ amount: '  ' });
    expect(result.amountError).toBe('Escribe un importe');
    expect(result.valid).toBe(false);
    expect(result.input).toBeNull();
  });

  it('rejects an invalid or zero amount', () => {
    expect(validate({ amount: 'abc' }).amountError).toBe('Importe no válido');
    expect(validate({ amount: '0' }).amountError).toBe('Importe no válido');
  });

  it('rejects a missing or archived category', () => {
    expect(validate({ categoryId: null }).categoryError).toBe('Elige una categoría');
    expect(validate({ categoryId: 'b' }).categoryError).toBe('Elige una categoría');
    expect(validate({ categoryId: 'zzz' }).categoryError).toBe('Elige una categoría');
  });

  it('validates the title and its limit', () => {
    expect(validate({ title: '   ' }).titleError).toBe('Escribe un título');
    expect(validate({ title: 'a'.repeat(30) }).titleError).toBeNull();
    expect(validate({ title: 'a'.repeat(31) }).titleError).toBe('Máximo 30 caracteres');
  });

  it('validates the date', () => {
    expect(validate({ date: '2026-02-30' }).dateError).toBe('Fecha no válida');
    expect(validate({ date: '' }).dateError).toBe('Fecha no válida');
    expect(validate({ date: '2026-12-21' }).dateError).toBe(
      'La fecha no puede ser posterior a hoy',
    );
    expect(validate({ date: '2026-12-20' }).dateError).toBeNull();
  });

  it('validates the description limit', () => {
    expect(validate({ description: 'a'.repeat(200) }).descriptionError).toBeNull();
    expect(validate({ description: 'a'.repeat(201) }).descriptionError).toBe(
      'Máximo 200 caracteres',
    );
  });
});
