import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { Button } from '../../../../shared/button/button';
import { Icon } from '../../../../shared/icon/icon';
import { monthKey } from '../../../../data/values/dates/month';
import { buildCategoryListGroups, type CategoryListGroups } from './category-list-rows';
import { CategoryListView } from './category-list-view';
import type { SortKey } from '../../logic/category-sort';
import { CategoryRow } from '../../components/category-row/category-row';
import { CategorySortMenu } from '../../components/category-sort-menu/category-sort-menu';
import { Dialog } from '../../../../shared/dialog/dialog';
import { createLongPress } from '../../../../shared/long-press/long-press';
import { Pager } from '../../../../shared/pager/pager';
import { createPagination } from '../../../../shared/pagination/pagination';

@Component({
  imports: [Button, CategoryRow, CategorySortMenu, Dialog, Icon, Pager, RouterLink],
  templateUrl: './category-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page' },
})
export class CategoryList {
  protected readonly store = inject(DataStore);
  private readonly view = inject(CategoryListView);

  protected readonly sortKey = this.view.sortKey.asReadonly();

  protected readonly groups = computed<CategoryListGroups>(() => {
    const data = this.store.data();
    if (data === null) {
      return { active: [], archived: [] };
    }
    const month = monthKey(new Date(), data.settings.monthStartDay);
    return buildCategoryListGroups(data, month, this.sortKey());
  });

  protected readonly pagination = createPagination(
    computed(() => this.groups().active),
    this.view.requestedPage,
  );

  protected readonly selected = signal<readonly string[]>([]);
  protected readonly selecting = computed(() => this.selected().length > 0);
  protected readonly deleteDialogOpen = signal(false);
  protected readonly deleting = signal(false);
  protected readonly deleteFailed = signal(false);

  private readonly longPress = createLongPress();

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected startPress(row: { id: string; deletable: boolean }): void {
    this.longPress.start(() => this.toggle(row.id), row.deletable);
  }

  protected cancelPress(): void {
    this.longPress.cancel();
  }

  protected onRowClick(event: Event, row: { id: string; deletable: boolean }): void {
    if (this.longPress.consume()) {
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

  protected chooseSort(key: SortKey): void {
    this.view.sortKey.set(key);
    this.view.requestedPage.set(0);
  }
}
