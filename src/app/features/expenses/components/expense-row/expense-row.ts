import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import type { Category, Expense } from '../../../../data/models';
import { categoryColorVar } from '../../../../data/values/color/color';
import { formatMoney } from '../../../../data/values/money/amount';
import { Icon } from '../../../../shared/icon/icon';
import { dayMonthLabel } from '../../../../data/values/dates/date-labels';
import { expenseRowAriaLabel, expenseRowSubtitle } from './expense-row-label';

@Component({
  imports: [Icon, RouterLink],
  selector: 'dn-expense-row',
  styleUrl: './expense-row.scss',
  templateUrl: './expense-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseRow {
  private readonly store = inject(DataStore);

  readonly expense = input.required<Expense>();
  readonly category = input.required<Category>();
  readonly showCategory = input(false);
  readonly dateLabel = input<string | null>(null);

  protected readonly colorVar = computed(() => categoryColorVar(this.category().color));
  protected readonly amount = computed(() => {
    const settings = this.store.data()?.settings;
    return formatMoney(
      this.expense().amountCents,
      settings?.currency ?? 'EUR',
      settings?.moneyFormat ?? 'comma',
    );
  });
  protected readonly subtitle = computed(() =>
    expenseRowSubtitle(this.showCategory() ? this.category().name : null, this.dateLabel()),
  );
  protected readonly ariaLabel = computed(() =>
    expenseRowAriaLabel({
      title: this.expense().title,
      amount: this.amount(),
      dateLabel: this.dateLabel() ?? dayMonthLabel(this.expense().date),
    }),
  );
}
