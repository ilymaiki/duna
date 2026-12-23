import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import type { Expense } from '../../../../data/models';
import { formatMoney } from '../../../../data/values/money/amount';
import { isoDate } from '../../../../data/values/dates/date';
import { Button } from '../../../../shared/button/button';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';
import { Icon } from '../../../../shared/icon/icon';
import { BACKGROUND_QUERY } from '../../../../shared/modal-layout/background-page';
import { BarChart } from '../../components/bar-chart/bar-chart';
import { buildBars } from '../../components/bar-chart/bars';
import { periodBreakdown } from '../../components/category-breakdown/breakdown';
import { CategoryBreakdown } from '../../components/category-breakdown/category-breakdown';
import { CategoryChips } from '../../components/category-chips/category-chips';
import { relativeDayLabel } from '../../../../data/values/dates/date-labels';
import { groupExpensesByDay } from '../../logic/day-groups';
import { DayList } from '../../components/day-list/day-list';
import { historyCategories } from '../../components/category-chips/history-categories';
import {
  historyQueryParams,
  parseHistoryQuery,
  type HistoryQuery,
  type HistoryView,
} from '../../logic/history-query';
import {
  currentPeriod,
  oldestPeriod,
  periodDates,
  periodTitle,
  shiftPeriod,
  type PeriodView,
} from '../../logic/period-nav';
import { matchingExpenses } from './history-expenses';
import { ViewSwitch } from '../../components/view-switch/view-switch';

@Component({
  imports: [
    BarChart,
    Button,
    CategoryBreakdown,
    CategoryChips,
    CategoryColorPipe,
    DayList,
    Icon,
    RouterLink,
    ViewSwitch,
  ],
  templateUrl: './history.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page' },
})
export class History {
  protected readonly store = inject(DataStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly backgroundQuery = inject(BACKGROUND_QUERY, { optional: true });
  private readonly params =
    this.backgroundQuery !== null
      ? signal(this.backgroundQuery)
      : toSignal(this.route.queryParamMap, {
          initialValue: this.route.snapshot.queryParamMap,
        });
  private readonly today = new Date();

  protected readonly categories = computed(() => {
    const data = this.store.data();
    return data === null ? [] : historyCategories(data);
  });

  protected readonly query = computed<HistoryQuery | null>(() => {
    const data = this.store.data();
    if (data === null) {
      return null;
    }
    return parseHistoryQuery(
      this.params(),
      data.categories,
      this.today,
      data.settings.monthStartDay,
    );
  });

  protected readonly categoryId = computed(() => this.query()?.categoryId ?? null);
  protected readonly todayIso = isoDate(this.today);
  protected readonly allCategories = computed(() => this.store.data()?.categories ?? []);

  protected readonly groups = computed(() => {
    const data = this.store.data();
    if (data === null) {
      return [];
    }
    return groupExpensesByDay(this.scopedExpenses(), data.settings.monthStartDay);
  });

  protected readonly selectedCategory = computed(() => {
    const categoryId = this.categoryId();
    return this.allCategories().find((category) => category.id === categoryId) ?? null;
  });

  protected readonly periodView = computed<PeriodView | null>(() => {
    const view = this.query()?.view ?? 'days';
    return view === 'days' ? null : view;
  });

  private readonly scopedExpenses = computed<Expense[]>(() => {
    const data = this.store.data();
    if (data === null) {
      return [];
    }
    return matchingExpenses(data.expenses, { categoryId: this.categoryId() });
  });

  protected readonly title = computed(() => {
    const view = this.periodView();
    const query = this.query();
    const data = this.store.data();
    if (view === null || query === null || data === null) {
      return '';
    }
    return periodTitle(view, query.period, data.settings.monthStartDay);
  });

  protected readonly isCurrentPeriod = computed(() => {
    const view = this.periodView();
    const query = this.query();
    const data = this.store.data();
    if (view === null || query === null || data === null) {
      return true;
    }
    return query.period >= currentPeriod(view, this.today, data.settings.monthStartDay);
  });

  protected readonly isOldestPeriod = computed(() => {
    const view = this.periodView();
    const query = this.query();
    const data = this.store.data();
    if (view === null || query === null || data === null) {
      return true;
    }
    return (
      query.period <=
      oldestPeriod(view, this.scopedExpenses(), data.settings.monthStartDay, this.today)
    );
  });

  protected readonly bars = computed(() => {
    const view = this.periodView();
    const query = this.query();
    const data = this.store.data();
    if (view === null || query === null || data === null) {
      return [];
    }
    return buildBars(
      view,
      query.period,
      data.expenses,
      data.categories,
      data.settings.monthStartDay,
      {
        currency: data.settings.currency,
        moneyFormat: data.settings.moneyFormat,
        today: this.todayIso,
        categoryId: query.categoryId,
      },
    );
  });

  private readonly selection = signal<{ context: string; day: string } | null>(null);

  protected readonly selectedDay = computed(() => {
    const selection = this.selection();
    const query = this.query();
    if (selection === null || query === null || query.view === 'year') {
      return null;
    }
    return selection.context === this.contextOf(query) ? selection.day : null;
  });

  protected readonly breakdown = computed(() => {
    const data = this.store.data();
    const query = this.query();
    if (data === null || query === null || query.view === 'days' || this.selectedDay() !== null) {
      return [];
    }
    const items = periodBreakdown(
      data,
      periodDates(query.view, query.period, data.settings.monthStartDay),
      query.view === 'month' ? query.period : null,
    );
    return query.categoryId === null
      ? items
      : items
          .filter((item) => item.category.id === query.categoryId)
          .map((item) => ({ ...item, percent: 100 }));
  });

  protected readonly showPeriodList = computed(
    () => this.selectedDay() !== null || this.categoryId() !== null,
  );

  private readonly listExpenses = computed<Expense[]>(() => {
    const data = this.store.data();
    const query = this.query();
    if (data === null || query === null || query.view === 'days') {
      return [];
    }
    const day = this.selectedDay();
    const dates =
      day === null
        ? periodDates(query.view, query.period, data.settings.monthStartDay)
        : { start: day, end: day };
    return matchingExpenses(this.scopedExpenses(), { dates });
  });

  protected readonly periodGroups = computed(() => {
    const data = this.store.data();
    if (data === null || !this.showPeriodList()) {
      return [];
    }
    return groupExpensesByDay(this.listExpenses(), data.settings.monthStartDay);
  });

  protected readonly periodEmptyMessage = computed(() => {
    if (this.listExpenses().length > 0) {
      return null;
    }
    return this.selectedDay() === null ? 'No hay gastos en este periodo' : 'No hay gastos este día';
  });

  protected readonly totalLabel = computed(() => {
    const data = this.store.data();
    const query = this.query();
    if (data === null || query === null || query.view === 'days') {
      return '';
    }
    const cents = this.listExpenses().reduce((sum, expense) => sum + expense.amountCents, 0);
    return formatMoney(cents, data.settings.currency, data.settings.moneyFormat);
  });

  protected readonly selectedDayLabel = computed(() => {
    const day = this.selectedDay();
    return day === null ? null : relativeDayLabel(day, this.todayIso);
  });

  private contextOf(query: HistoryQuery): string {
    return `${query.view}|${query.period}|${query.categoryId ?? ''}`;
  }

  protected shiftPeriodBy(offset: number): void {
    const view = this.periodView();
    const query = this.query();
    if (view === null || query === null) {
      return;
    }
    void this.router.navigate([], {
      queryParams: historyQueryParams({
        ...query,
        period: shiftPeriod(view, query.period, offset),
      }),
      replaceUrl: true,
    });
  }

  protected selectBar(key: string): void {
    const query = this.query();
    if (query === null || query.view === 'days') {
      return;
    }
    if (query.view === 'year') {
      void this.router.navigate([], {
        queryParams: historyQueryParams({ ...query, view: 'month', period: key }),
      });
      return;
    }
    this.selection.set(
      this.selectedDay() === key ? null : { context: this.contextOf(query), day: key },
    );
  }

  protected clearSelection(): void {
    this.selection.set(null);
  }

  protected selectView(view: HistoryView): void {
    const query = this.query();
    if (query === null) {
      return;
    }
    void this.router.navigate([], {
      queryParams: historyQueryParams({ view, period: '', categoryId: query.categoryId }),
      replaceUrl: true,
    });
  }

  protected selectCategory(categoryId: string | null): void {
    const query = this.query();
    if (query === null) {
      return;
    }
    void this.router.navigate([], {
      queryParams: historyQueryParams({ ...query, categoryId }),
      replaceUrl: true,
    });
  }
}
