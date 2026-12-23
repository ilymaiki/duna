import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import type { Category } from '../../../../data/models';
import { Button } from '../../../../shared/button/button';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';
import { Icon } from '../../../../shared/icon/icon';
import { createPagination, pageOf } from '../../../../shared/pagination/pagination';

@Component({
  selector: 'dn-category-chips',
  imports: [Button, CategoryColorPipe, Icon],
  styleUrl: './category-chips.scss',
  templateUrl: './category-chips.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryChips {
  readonly categories = input.required<readonly Category[]>();
  readonly selectedId = input<string | null>(null);
  readonly selected = output<string | null>();

  private readonly slots = computed(() => [null, ...this.categories()]);

  private readonly requestedPage = linkedSignal(() => {
    const id = this.selectedId();
    const index = id === null ? 0 : this.categories().findIndex((c) => c.id === id) + 1;
    return pageOf(index);
  });

  protected readonly pagination = createPagination(this.slots, this.requestedPage);
  protected readonly pages = computed(() =>
    this.pagination.pages().map((slots, page) => ({
      showTodas: page === 0,
      categories: slots.filter((category) => category !== null),
    })),
  );
}
