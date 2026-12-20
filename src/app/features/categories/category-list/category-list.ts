import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataStore } from '../../../data/data-store';
import { Button } from '../../../shared/button/button';
import { Icon } from '../../../shared/icon/icon';
import { groupCategories } from './category-groups';

@Component({
  imports: [Button, Icon, RouterLink],
  styleUrl: './category-list.scss',
  templateUrl: './category-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryList {
  protected readonly store = inject(DataStore);

  protected readonly groups = computed(() => {
    const data = this.store.data();
    return data === null
      ? { active: [], archived: [] }
      : groupCategories(data.categories, data.shortcuts);
  });
}
