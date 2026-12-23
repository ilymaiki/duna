import type { Category, Currency, Expense, MoneyFormat } from '../../../../data/models';
import { formatMoney } from '../../../../data/values/money/amount';
import { categoryColorVar } from '../../../../data/values/color/color';
import { isInMonth } from '../../../../data/values/dates/month';
import { monthDays, weekDays, yearMonths } from '../../../../data/values/dates/period';
import {
  capitalizedMonthYearLabel,
  relativeDayLabel,
} from '../../../../data/values/dates/date-labels';
import type { PeriodView } from '../../logic/period-nav';

export interface BarSegmentData {
  categoryId: string;
  color: string;
  cents: number;
}

export interface Bar {
  key: string;
  label: string;
  ariaLabel: string;
  totalCents: number;
  segments: BarSegmentData[];
}

export interface BarOptions {
  currency: Currency;
  moneyFormat: MoneyFormat;
  today: string;
  categoryId?: string | null;
}

const WEEK_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const YEAR_LABELS = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const LABELED_DAYS = [1, 5, 10, 15, 20, 25];

function stack(expenses: Expense[], categories: Category[]): BarSegmentData[] {
  const segments: BarSegmentData[] = [];
  for (const category of categories) {
    const cents = expenses
      .filter((expense) => expense.categoryId === category.id)
      .reduce((sum, expense) => sum + expense.amountCents, 0);
    if (cents > 0) {
      segments.push({ categoryId: category.id, color: categoryColorVar(category.color), cents });
    }
  }
  return segments;
}

function makeBar(
  key: string,
  label: string,
  title: string,
  expenses: Expense[],
  categories: Category[],
  options: BarOptions,
): Bar {
  const segments = stack(expenses, categories);
  const totalCents = segments.reduce((sum, segment) => sum + segment.cents, 0);
  const money = formatMoney(totalCents, options.currency, options.moneyFormat);
  return { key, label, ariaLabel: `${title}: ${money}`, totalCents, segments };
}

export function buildBars(
  view: PeriodView,
  period: string,
  expenses: Expense[],
  categories: Category[],
  startDay: number,
  options: BarOptions,
): Bar[] {
  const categoryId = options.categoryId ?? null;
  const visible = categoryId === null ? categories : categories.filter((c) => c.id === categoryId);
  const scoped =
    categoryId === null
      ? expenses
      : expenses.filter((expense) => expense.categoryId === categoryId);

  if (view === 'year') {
    return yearMonths(Number(period)).map((month, index) =>
      makeBar(
        month,
        YEAR_LABELS[index],
        capitalizedMonthYearLabel(month),
        scoped.filter((expense) => isInMonth(expense.date, month, startDay)),
        visible,
        options,
      ),
    );
  }

  const days = view === 'week' ? weekDays(period) : monthDays(period, startDay);
  return days.map((day, index) => {
    const dayNumber = Number(day.slice(8));
    const label =
      view === 'week'
        ? WEEK_LABELS[index]
        : index === 0 || LABELED_DAYS.includes(dayNumber)
          ? String(dayNumber)
          : '';
    return makeBar(
      day,
      label,
      relativeDayLabel(day, options.today),
      scoped.filter((expense) => expense.date === day),
      visible,
      options,
    );
  });
}
