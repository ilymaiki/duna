import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Icon } from '../../../../shared/icon/icon';
import { SORT_OPTIONS, type SortKey } from '../../logic/category-sort';

@Component({
  imports: [Icon],
  selector: 'dn-category-sort-menu',
  templateUrl: './category-sort-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'c-menu c-menu--stretch',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'open.set(false)',
  },
})
export class CategorySortMenu {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly sortKey = input.required<SortKey>();

  readonly sortKeyChange = output<SortKey>();

  protected readonly options = SORT_OPTIONS;
  protected readonly open = signal(false);
  protected readonly label = computed(
    () => SORT_OPTIONS.find((option) => option.key === this.sortKey())?.label ?? '',
  );

  protected toggle(): void {
    this.open.update((open) => !open);
  }

  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  protected choose(key: SortKey): void {
    this.sortKeyChange.emit(key);
    this.open.set(false);
  }
}
