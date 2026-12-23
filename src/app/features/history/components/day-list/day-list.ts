import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { DataStore } from '../../../../data/data-store';
import type { Category, Expense } from '../../../../data/models';
import { formatMoney } from '../../../../data/values/money/amount';
import { ExpenseRow } from '../../../expenses/components/expense-row/expense-row';
import {
  capitalizedMonthYearLabel,
  relativeDayLabel,
} from '../../../../data/values/dates/date-labels';
import type { MonthGroup } from '../../logic/day-groups';
import { hasMoreMonths, INITIAL_MONTHS, nextMonthCount } from './month-chunks';

interface DayRow {
  expense: Expense;
  category: Category;
}

interface DayView {
  date: string;
  label: string;
  total: string;
  rows: DayRow[];
}

interface MonthView {
  month: string;
  title: string;
  total: string;
  days: DayView[];
}

@Component({
  selector: 'dn-day-list',
  imports: [ExpenseRow],
  styleUrl: './day-list.scss',
  templateUrl: './day-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayList {
  private readonly store = inject(DataStore);

  readonly groups = input.required<readonly MonthGroup[]>();
  readonly categories = input.required<readonly Category[]>();
  readonly today = input.required<string>();
  readonly showMonths = input(true);
  readonly showCategory = input(false);

  private readonly sentinel = viewChild<ElementRef<HTMLElement>>('sentinel');
  private readonly count = linkedSignal<readonly MonthGroup[], number>({
    source: this.groups,
    computation: () => INITIAL_MONTHS,
  });

  protected readonly headingLevel = computed(() => (this.showMonths() ? 3 : 2));
  protected readonly hasMore = computed(
    () => this.showMonths() && hasMoreMonths(this.count(), this.groups().length),
  );
  protected readonly months = computed<MonthView[]>(() => {
    const settings = this.store.data()?.settings;
    const money = (cents: number) =>
      formatMoney(cents, settings?.currency ?? 'EUR', settings?.moneyFormat ?? 'comma');
    const byId = new Map(this.categories().map((category) => [category.id, category]));
    const visible = this.showMonths() ? this.groups().slice(0, this.count()) : this.groups();
    return visible.map((month) => ({
      month: month.month,
      title: capitalizedMonthYearLabel(month.month),
      total: money(month.totalCents),
      days: month.days
        .map((day) => ({
          date: day.date,
          label: relativeDayLabel(day.date, this.today()),
          total: money(day.totalCents),
          rows: day.expenses.flatMap((expense) => {
            const category = byId.get(expense.categoryId);
            return category === undefined ? [] : [{ expense, category }];
          }),
        }))
        .filter((day) => day.rows.length > 0),
    }));
  });

  constructor() {
    effect((onCleanup) => {
      const element = this.sentinel()?.nativeElement;
      this.count();
      if (element === undefined) {
        return;
      }
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.count.update((count) => nextMonthCount(count, this.groups().length));
        }
      });
      observer.observe(element);
      onCleanup(() => observer.disconnect());
    });
  }
}
