import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { categoryNameKey } from '../../../../data/categories/categories';
import type { Category } from '../../../../data/models';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';
import { Dialog } from '../../../../shared/dialog/dialog';
import { Field } from '../../../../shared/field/field';
import { Icon } from '../../../../shared/icon/icon';
import { Pager } from '../../../../shared/pager/pager';
import { createPagination } from '../../../../shared/pagination/pagination';

@Component({
  selector: 'dn-category-picker',
  imports: [CategoryColorPipe, Dialog, Field, Icon, Pager],
  styleUrl: './category-picker.scss',
  templateUrl: './category-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryPicker {
  readonly open = input(false);
  readonly options = input<Category[]>([]);
  readonly selectedId = input<string | null>(null);

  readonly closed = output<void>();
  readonly chosen = output<string>();

  protected readonly query = signal('');

  protected readonly filtered = computed(() => {
    const key = categoryNameKey(this.query().trim());
    return key === ''
      ? this.options()
      : this.options().filter((category) => categoryNameKey(category.name).includes(key));
  });
  protected readonly pagination = createPagination(this.filtered);
  protected readonly hasQuery = computed(() => this.query().trim() !== '');

  protected onQuery(event: Event): void {
    this.pagination.goTo(0);
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected choose(id: string): void {
    this.chosen.emit(id);
  }
}
