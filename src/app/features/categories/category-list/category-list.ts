import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { canDeleteCategory } from '../../../data/categories/categories';
import { DataStore } from '../../../data/data-store';
import { Button } from '../../../shared/button/button';
import { Icon } from '../../../shared/icon/icon';
import { formatMoney } from '../../../data/values/amount';
import { isInMonth, monthKey } from '../../../data/values/month';
import { groupCategories } from './category-groups';
import { CategoryListView } from './category-list-view';
import { SORT_OPTIONS, sortRows, type SortKey } from './category-sort';
import { CategoryColorPipe } from '../../../shared/category-color/category-color.pipe';
import { Dialog } from '../../../shared/dialog/dialog';

const LONG_PRESS_MS = 450;
const PAGE_SIZE = 5;

@Component({
  imports: [Button, Dialog, Icon, RouterLink, CategoryColorPipe],
  styleUrl: './category-list.scss',
  templateUrl: './category-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'sortOpen.set(false)',
  },
})
export class CategoryList {
  protected readonly store = inject(DataStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly view = inject(CategoryListView);

  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly sortKey = this.view.sortKey.asReadonly();
  protected readonly sortOpen = signal(false);
  protected readonly sortLabel = computed(
    () => SORT_OPTIONS.find((option) => option.key === this.sortKey())?.label ?? '',
  );

  protected readonly groups = computed(() => {
    const data = this.store.data();
    if (data === null) {
      return { active: [], archived: [] };
    }
    const month = monthKey(new Date(), data.settings.monthStartDay);
    const currency = data.settings.currency;
    const { active, archived } = groupCategories(data.categories, data.shortcuts);
    const rows = active.map((row) => {
      const spentCents = data.expenses
        .filter(
          (expense) =>
            expense.categoryId === row.id &&
            isInMonth(expense.date, month, data.settings.monthStartDay),
        )
        .reduce((sum, expense) => sum + expense.amountCents, 0);
      return {
        ...row,
        spentCents,
        spent: formatMoney(spentCents, currency, data.settings.moneyFormat),
        deletable: canDeleteCategory(data, row.id),
      };
    });
    return { active: sortRows(rows, this.sortKey()), archived };
  });

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.groups().active.length / PAGE_SIZE)),
  );
  protected readonly page = computed(() =>
    Math.min(this.view.requestedPage(), this.pageCount() - 1),
  );
  protected readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, page) =>
      this.groups().active.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    ),
  );

  protected readonly selected = signal<readonly string[]>([]);
  protected readonly selecting = computed(() => this.selected().length > 0);
  protected readonly deleteDialogOpen = signal(false);
  protected readonly deleting = signal(false);
  protected readonly deleteFailed = signal(false);

  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private pressed = false;

  protected goToPage(offset: number): void {
    this.view.requestedPage.set(Math.min(Math.max(this.page() + offset, 0), this.pageCount() - 1));
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected startPress(row: { id: string; deletable: boolean }): void {
    this.cancelPress();
    this.pressed = false;
    if (!row.deletable) {
      return;
    }
    this.pressTimer = setTimeout(() => {
      this.pressTimer = null;
      this.pressed = true;
      this.toggle(row.id);
    }, LONG_PRESS_MS);
  }

  protected cancelPress(): void {
    if (this.pressTimer !== null) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  protected onRowClick(event: Event, row: { id: string; deletable: boolean }): void {
    if (this.pressed) {
      this.pressed = false;
      event.preventDefault();
      return;
    }
    if (this.selecting()) {
      event.preventDefault();
      if (row.deletable) {
        this.toggle(row.id);
      }
    }
  }

  protected clearSelection(): void {
    this.selected.set([]);
  }

  protected requestDelete(): void {
    this.deleteFailed.set(false);
    this.deleteDialogOpen.set(true);
  }

  protected closeDeleteDialog(): void {
    this.deleteDialogOpen.set(false);
  }

  protected async confirmDelete(): Promise<void> {
    this.deleteDialogOpen.set(false);
    this.deleting.set(true);
    let failed = false;
    try {
      for (const id of this.selected()) {
        if (!(await this.store.deleteCategory(id))) {
          failed = true;
        }
      }
    } catch {
      failed = true;
    } finally {
      this.deleting.set(false);
    }
    this.deleteFailed.set(failed);
    this.selected.set([]);
  }

  private toggle(id: string): void {
    this.selected.update((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  protected toggleSort(): void {
    this.sortOpen.update((open) => !open);
  }

  protected onDocumentClick(event: Event): void {
    const wrap = this.host.nativeElement.querySelector('.category-list__sort-wrap');
    if (this.sortOpen() && !wrap?.contains(event.target as Node)) {
      this.sortOpen.set(false);
    }
  }

  protected chooseSort(key: SortKey): void {
    this.view.sortKey.set(key);
    this.view.requestedPage.set(0);
    this.sortOpen.set(false);
  }
}
