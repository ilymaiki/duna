import { expenseRowAriaLabel, expenseRowSubtitle } from './expense-row-label';

describe('expenseRowAriaLabel', () => {
  it('joins title, amount and date', () => {
    expect(
      expenseRowAriaLabel({ title: 'Luz', amount: '30,50 €', dateLabel: '9 de diciembre' }),
    ).toBe('Luz, 30,50 €, 9 de diciembre');
  });
});

describe('expenseRowSubtitle', () => {
  it('joins category name and date', () => {
    expect(expenseRowSubtitle('Hogar', '9 de diciembre')).toBe('Hogar · 9 de diciembre');
  });

  it('skips the missing parts', () => {
    expect(expenseRowSubtitle('Hogar', null)).toBe('Hogar');
    expect(expenseRowSubtitle(null, '9 de diciembre')).toBe('9 de diciembre');
    expect(expenseRowSubtitle(null, null)).toBe('');
    expect(expenseRowSubtitle('', '')).toBe('');
  });
});
