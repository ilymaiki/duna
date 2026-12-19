import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { formatMoney } from '../../data/amount';
import { DataStore } from '../../data/data-store';
import { isoDate } from '../../shared/app-header/today-label';
import { Icon } from '../../shared/icon/icon';
import { CategoryCard } from './category-card/category-card';
import { pickGreeting } from './greeting';
import { buildSegments, monthKey, monthTitle, summarizeMonth, type LimitStatus } from './month-summary';

const LAUNCH_ROLL = Math.random();

@Component({
  imports: [Icon, CategoryCard],
  styleUrl: './home.scss',
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly store = inject(DataStore);

  private readonly now = new Date();
  private readonly month = monthKey(this.now);

  protected readonly title = monthTitle(this.month);
  protected readonly currency = computed(() => this.store.data()?.settings.currency ?? 'EUR');
  protected readonly summary = computed(() => {
    const data = this.store.data();
    return data === null ? null : summarizeMonth(data, this.month);
  });
  protected readonly total = computed(() => {
    const summary = this.summary();
    return summary === null ? null : formatMoney(summary.totalCents, this.currency());
  });
  protected readonly budget = computed(() => {
    const budget = this.summary()?.budget ?? null;
    if (budget === null) {
      return null;
    }
    const over = budget.remainingCents < 0;
    return {
      over,
      label: over ? 'Te has pasado' : 'Te queda',
      amount: formatMoney(Math.abs(budget.remainingCents), this.currency()),
      limit: formatMoney(budget.limitCents, this.currency()),
    };
  });
  protected readonly segments = computed(() => {
    const summary = this.summary();
    return summary === null ? [] : buildSegments(summary.categories, summary.totalCents);
  });
  protected readonly greeting = computed(() => {
    const data = this.store.data();
    const summary = this.summary();
    if (data === null || summary === null) {
      return null;
    }
    const today = isoDate(this.now);
    const todaySpentCents = data.expenses
      .filter((expense) => expense.date === today)
      .reduce((sum, expense) => sum + expense.amountCents, 0);
    const limitStatuses = summary.categories
      .map((category) => category.status)
      .filter((status): status is LimitStatus => status !== null);
    return pickGreeting(
      {
        name: data.settings.name,
        now: this.now,
        todaySpentCents,
        currency: data.settings.currency,
        limitStatuses,
      },
      LAUNCH_ROLL,
    );
  });
}
