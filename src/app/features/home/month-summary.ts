import type { AppData, Category, CategoryColor, Expense } from '../../data/models';
import { isInMonth, limitFor } from '../../data/values/month';
import type { IconName } from '../../shared/icon/icons';

export type LimitStatus = 'success' | 'warning' | 'danger';

export interface CategorySummary {
  id: string;
  name: string;
  icon: IconName;
  color: CategoryColor;
  spentCents: number;
  limitCents: number | null;
  remainingCents: number | null;
  percent: number | null;
  status: LimitStatus | null;
}

export interface MonthBudget {
  limitCents: number;
  spentCents: number;
  remainingCents: number;
}

export interface MonthSummary {
  totalCents: number;
  categories: CategorySummary[];
  budget: MonthBudget | null;
}

export function monthTitle(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  const name = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(
    new Date(year, monthNumber - 1, 1),
  );
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}

export function limitStatus(spentCents: number, limitCents: number): LimitStatus {
  const spent = spentCents * 100;
  if (spent > limitCents * 100) return 'danger';
  if (spent >= limitCents * 80) return spentCents === 0 ? 'success' : 'warning';
  return 'success';
}

export function limitPercent(spentCents: number, limitCents: number): number {
  if (limitCents <= 0) return 0;
  return Math.floor((spentCents * 100) / limitCents);
}

function summarizeOne(
  data: AppData,
  category: Category,
  monthExpenses: Expense[],
  month: string,
): CategorySummary {
  const spentCents = monthExpenses
    .filter((expense) => expense.categoryId === category.id)
    .reduce((sum, expense) => sum + expense.amountCents, 0);
  const limitCents = limitFor(data.limits, category.id, month);
  return {
    id: category.id,
    name: category.name,
    icon: category.icon,
    color: category.color,
    spentCents,
    limitCents,
    remainingCents: limitCents === null ? null : limitCents - spentCents,
    percent: limitCents === null ? null : limitPercent(spentCents, limitCents),
    status: limitCents === null ? null : limitStatus(spentCents, limitCents),
  };
}

function expensesOfMonth(data: AppData, month: string): Expense[] {
  const { monthStartDay } = data.settings;
  return data.expenses.filter((expense) => isInMonth(expense.date, month, monthStartDay));
}

export function summarizeMonth(data: AppData, month: string): MonthSummary {
  const monthExpenses = expensesOfMonth(data, month);
  const totalCents = monthExpenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  const categories = data.categories
    .filter((category) => !category.archived)
    .map((category) => summarizeOne(data, category, monthExpenses, month));

  return { totalCents, categories, budget: buildBudget(categories) };
}

export function summarizeCategory(
  data: AppData,
  id: string,
  month: string,
): CategorySummary | null {
  const category = data.categories.find((candidate) => candidate.id === id);
  return category === undefined
    ? null
    : summarizeOne(data, category, expensesOfMonth(data, month), month);
}

export function categoryMonthExpenses(data: AppData, id: string, month: string): Expense[] {
  return expensesOfMonth(data, month)
    .filter((expense) => expense.categoryId === id)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function buildBudget(categories: CategorySummary[]): MonthBudget | null {
  const limited = categories.filter((category) => category.limitCents !== null);
  if (limited.length === 0) {
    return null;
  }
  const limitCents = limited.reduce((sum, category) => sum + (category.limitCents ?? 0), 0);
  const spentCents = limited.reduce((sum, category) => sum + category.spentCents, 0);
  return { limitCents, spentCents, remainingCents: limitCents - spentCents };
}

export interface BarSegment {
  id: string;
  name: string;
  color: CategoryColor;
  permille: number;
}

export function buildSegments(categories: CategorySummary[], totalCents: number): BarSegment[] {
  if (totalCents <= 0) return [];
  const segments: BarSegment[] = [];
  let cumulativeCents = 0;
  let previousEdge = 0;
  for (const category of categories) {
    if (category.spentCents <= 0) continue;
    cumulativeCents += category.spentCents;
    const edge = Math.min(1000, Math.floor((cumulativeCents * 1000) / totalCents));
    segments.push({
      id: category.id,
      name: category.name,
      color: category.color,
      permille: edge - previousEdge,
    });
    previousEdge = edge;
  }
  return segments;
}
