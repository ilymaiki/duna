export interface ExpenseRowLabelParts {
  title: string;
  amount: string;
  dateLabel: string;
}

export function expenseRowAriaLabel({ title, amount, dateLabel }: ExpenseRowLabelParts): string {
  return `${title}, ${amount}, ${dateLabel}`;
}

export function expenseRowSubtitle(categoryName: string | null, dateLabel: string | null): string {
  return [categoryName, dateLabel].filter((part): part is string => !!part).join(' · ');
}
