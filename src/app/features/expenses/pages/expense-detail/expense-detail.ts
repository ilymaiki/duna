import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import type { Expense } from '../../../../data/models';
import { formatMoney } from '../../../../data/values/money/amount';
import { categoryColorVar } from '../../../../data/values/color/color';
import { Button } from '../../../../shared/button/button';
import { Dialog } from '../../../../shared/dialog/dialog';
import { GoBack } from '../../../../shared/go-back/go-back';
import { Icon } from '../../../../shared/icon/icon';
import { NotFoundMessage } from '../../../not-found/components/not-found-message/not-found-message';
import { weekdayDayMonthYearLabel } from '../../../../data/values/dates/date-labels';
import { ExpenseAmount } from '../../components/expense-amount/expense-amount';

@Component({
  imports: [Button, Dialog, ExpenseAmount, Icon, NotFoundMessage, RouterLink],
  templateUrl: './expense-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page l-page--flush' },
})
export class ExpenseDetail {
  protected readonly store = inject(DataStore);
  private readonly goBack = inject(GoBack);

  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly deleteDialogOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly deleteFailed = signal(false);
  private expenseBeingDeleted: Expense | null = null;
  protected readonly expense = computed(
    () =>
      this.store.data()?.expenses.find((e) => e.id === this.id) ??
      (this.saving() ? this.expenseBeingDeleted : null),
  );
  protected readonly category = computed(() => {
    const expense = this.expense();
    return this.store.data()?.categories.find((c) => c.id === expense?.categoryId) ?? null;
  });
  protected readonly missing = computed(
    () => this.store.status() === 'ready' && this.expense() === null,
  );
  protected readonly colorVar = computed(() => categoryColorVar(this.category()?.color ?? 1));
  protected readonly amount = computed(() => {
    const settings = this.store.data()?.settings;
    return formatMoney(
      this.expense()?.amountCents ?? 0,
      settings?.currency ?? 'EUR',
      settings?.moneyFormat ?? 'comma',
    );
  });
  protected readonly dateLabel = computed(() => {
    const expense = this.expense();
    return expense === null ? '' : weekdayDayMonthYearLabel(expense.date);
  });

  protected requestDelete(): void {
    this.deleteFailed.set(false);
    this.deleteDialogOpen.set(true);
  }

  protected closeDeleteDialog(): void {
    this.deleteDialogOpen.set(false);
  }

  protected async confirmDelete(): Promise<void> {
    if (this.saving()) {
      return;
    }
    this.deleteDialogOpen.set(false);
    this.deleteFailed.set(false);
    this.expenseBeingDeleted = this.expense();
    this.saving.set(true);
    let deleted = false;
    try {
      deleted = await this.store.deleteExpense(this.id);
    } catch {
      deleted = false;
    }
    if (deleted) {
      this.back();
    } else {
      this.deleteFailed.set(true);
    }
    this.saving.set(false);
  }

  protected back(): void {
    this.goBack.go();
  }
}
