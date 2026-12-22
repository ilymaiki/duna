import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { categoryNameKey } from '../../../data/categories/categories';
import type { Category } from '../../../data/models';
import { Button } from '../../../shared/button/button';
import { CategoryColorPipe } from '../../../shared/category-color/category-color.pipe';
import { Dialog } from '../../../shared/dialog/dialog';
import { Field } from '../../../shared/field/field';
import { Icon } from '../../../shared/icon/icon';

const PAGE_SIZE = 5;

@Component({
  selector: 'dn-category-picker',
  imports: [Button, CategoryColorPipe, Dialog, Field, Icon],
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
  private readonly requestedPage = signal(0);

  protected readonly filtered = computed(() => {
    const key = categoryNameKey(this.query().trim());
    return key === ''
      ? this.options()
      : this.options().filter((category) => categoryNameKey(category.name).includes(key));
  });
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)),
  );
  protected readonly page = computed(() => Math.min(this.requestedPage(), this.pageCount() - 1));
  protected readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, page) =>
      this.filtered().slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    ),
  );
  protected readonly hasQuery = computed(() => this.query().trim() !== '');

  protected onQuery(event: Event): void {
    this.requestedPage.set(0);
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected goToPage(offset: number): void {
    this.requestedPage.set(Math.min(Math.max(this.page() + offset, 0), this.pageCount() - 1));
  }

  protected choose(id: string): void {
    this.chosen.emit(id);
  }
}
