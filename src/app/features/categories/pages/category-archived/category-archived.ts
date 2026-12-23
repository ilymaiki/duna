import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { Button } from '../../../../shared/button/button';
import { Icon } from '../../../../shared/icon/icon';
import { groupCategories } from '../../logic/category-groups';
import { CategoryRow } from '../../components/category-row/category-row';

@Component({
  imports: [Button, CategoryRow, Icon, RouterLink],
  templateUrl: './category-archived.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page' },
})
export class CategoryArchived {
  protected readonly store = inject(DataStore);

  protected readonly archived = computed(() => {
    const data = this.store.data();
    return data === null ? [] : groupCategories(data.categories, data.shortcuts).archived;
  });
}
