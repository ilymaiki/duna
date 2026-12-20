import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataStore } from '../../../data/data-store';
import { Button } from '../../../shared/button/button';
import { Icon } from '../../../shared/icon/icon';
import { groupCategories } from '../category-list/category-groups';
import { CategoryColorPipe } from '../../../shared/category-color/category-color.pipe';

@Component({
  imports: [Button, Icon, RouterLink, CategoryColorPipe],
  styleUrl: '../category-list/category-list.scss',
  templateUrl: './category-archived.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryArchived {
  protected readonly store = inject(DataStore);

  protected readonly archived = computed(() => {
    const data = this.store.data();
    return data === null ? [] : groupCategories(data.categories, data.shortcuts).archived;
  });
}
