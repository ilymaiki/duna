import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type WritableSignal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { formatMoney } from '../../../data/values/amount';
import { canDeleteCategory } from '../../../data/categories/categories';
import { DataStore } from '../../../data/data-store';
import { MAX_SHORTCUTS } from '../../../data/models';
import { monthKey } from '../../../data/values/month';
import { Button } from '../../../shared/button/button';
import { Dialog } from '../../../shared/dialog/dialog';
import { GoBack } from '../../../shared/go-back/go-back';
import { Icon } from '../../../shared/icon/icon';
import { CategoryCard } from '../../home/category-card/category-card';
import { categoryMonthExpenses, summarizeCategory } from '../../home/month-summary';
import { NotFound } from '../../not-found/not-found';
import { expenseDateLabel } from './expense-date';
import { categoryColorVar } from '../../../data/values/color';

const VISIBLE_EXPENSES = 3;

@Component({
  imports: [Button, CategoryCard, Dialog, Icon, NgComponentOutlet, RouterLink],
  styleUrl: './category-detail.scss',
  templateUrl: './category-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryDetail {
  protected readonly store = inject(DataStore);
  private readonly goBack = inject(GoBack);
  private readonly router = inject(Router);

  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly archiveDialogOpen = signal(false);
  protected readonly deleteDialogOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveFailed = signal(false);
  protected readonly deleteFailed = signal(false);

  protected readonly notFound = NotFound;
  private readonly month = computed(() =>
    monthKey(new Date(), this.store.data()?.settings.monthStartDay ?? 1),
  );
  protected readonly moneyFormat = computed(
    () => this.store.data()?.settings.moneyFormat ?? 'comma',
  );
  protected readonly currency = computed(() => this.store.data()?.settings.currency ?? 'EUR');
  protected readonly category = computed(
    () => this.store.data()?.categories.find((c) => c.id === this.id) ?? null,
  );
  protected readonly missing = computed(
    () => this.store.status() === 'ready' && this.category() === null,
  );
  protected readonly colorVar = computed(() => categoryColorVar(this.category()?.color ?? 1));
  protected readonly pinned = computed(
    () => this.store.data()?.shortcuts.includes(this.id) ?? false,
  );
  protected readonly pinsFull = computed(
    () => (this.store.data()?.shortcuts.length ?? 0) >= MAX_SHORTCUTS,
  );
  protected readonly canDelete = computed(() => {
    const data = this.store.data();
    return data !== null && canDeleteCategory(data, this.id);
  });
  protected readonly summary = computed(() => {
    const data = this.store.data();
    return data === null ? null : summarizeCategory(data, this.id, this.month());
  });
  protected readonly expenses = computed(() => {
    const data = this.store.data();
    if (data === null) {
      return [];
    }
    return categoryMonthExpenses(data, this.id, this.month()).map((expense) => ({
      id: expense.id,
      title: expense.title,
      date: expense.date,
      dateLabel: expenseDateLabel(expense.date),
      amount: formatMoney(expense.amountCents, this.currency(), this.moneyFormat()),
    }));
  });

  protected readonly visibleExpenses = computed(() => this.expenses().slice(0, VISIBLE_EXPENSES));
  protected readonly hasMoreExpenses = computed(() => this.expenses().length > VISIBLE_EXPENSES);

  protected async archive(): Promise<void> {
    if (this.store.data()?.shortcuts.includes(this.id)) {
      this.saveFailed.set(false);
      this.archiveDialogOpen.set(true);
      return;
    }
    await this.change(() => this.store.archiveCategory(this.id));
  }

  protected async confirmArchive(): Promise<void> {
    this.archiveDialogOpen.set(false);
    await this.change(() => this.store.archiveCategory(this.id));
  }

  protected closeArchiveDialog(): void {
    this.archiveDialogOpen.set(false);
  }

  protected async togglePin(): Promise<void> {
    await this.change(() =>
      this.pinned() ? this.store.removeShortcut(this.id) : this.store.addShortcut(this.id),
    );
  }

  protected async unarchive(): Promise<void> {
    await this.change(() => this.store.unarchiveCategory(this.id));
  }

  protected requestDelete(): void {
    this.deleteFailed.set(false);
    this.deleteDialogOpen.set(true);
  }

  protected async confirmDelete(): Promise<void> {
    this.deleteDialogOpen.set(false);
    const deleted = await this.change(() => this.store.deleteCategory(this.id), this.deleteFailed);
    if (deleted) {
      await this.router.navigate(['/categories'], { replaceUrl: true });
    }
  }

  protected closeDeleteDialog(): void {
    this.deleteDialogOpen.set(false);
  }

  protected back(): void {
    this.goBack.go();
  }

  private async change(
    action: () => Promise<boolean>,
    failed: WritableSignal<boolean> = this.saveFailed,
  ): Promise<boolean> {
    if (this.saving()) {
      return false;
    }
    this.saving.set(true);
    this.saveFailed.set(false);
    this.deleteFailed.set(false);
    try {
      if (await action()) {
        return true;
      }
      failed.set(true);
    } catch {
      failed.set(true);
    } finally {
      this.saving.set(false);
    }
    return false;
  }
}
