import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import type { Category } from '../../../data/models';
import { Button } from '../../../shared/button/button';
import { CategoryColorPipe } from '../../../shared/category-color/category-color.pipe';
import { Icon } from '../../../shared/icon/icon';
import { CHIPS_PER_PAGE, chipPageCount, chipPageOf, clampChipPage } from './chip-pages';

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

  private readonly total = computed(() => this.categories().length + 1);

  private readonly requestedPage = linkedSignal(() => {
    const id = this.selectedId();
    const index = id === null ? 0 : this.categories().findIndex((c) => c.id === id) + 1;
    return chipPageOf(index);
  });

  protected readonly page = computed(() => clampChipPage(this.requestedPage(), this.total()));
  protected readonly pageCount = computed(() => chipPageCount(this.total()));
  protected readonly showTodas = computed(() => this.page() === 0);
  protected readonly visible = computed(() => {
    const start = this.page() * CHIPS_PER_PAGE;
    return this.categories().slice(Math.max(0, start - 1), start + CHIPS_PER_PAGE - 1);
  });
  protected readonly selectedCategory = computed(
    () => this.categories().find((c) => c.id === this.selectedId()) ?? null,
  );
  protected readonly label = computed(() => {
    const category = this.selectedCategory();
    if (category === null) return 'Todas';
    return category.archived ? `${category.name} · Archivada` : category.name;
  });

  protected shift(step: number): void {
    this.requestedPage.set(clampChipPage(this.page() + step, this.total()));
  }
}
