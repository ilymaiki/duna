import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';
import { Icon } from '../../../../shared/icon/icon';
import type { CategoryRow as CategoryRowData } from '../../logic/category-groups';

@Component({
  imports: [CategoryColorPipe, Icon, RouterLink],
  selector: 'li[dnCategoryRow]',
  templateUrl: './category-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'c-card c-card--flush c-card--raised',
    '[class.c-card--selected]': 'selected()',
    '[class.c-card--locked]': 'locked()',
  },
})
export class CategoryRow {
  readonly category = input.required<CategoryRowData>();
  readonly spent = input<string | null>(null);
  readonly pinned = input(false);
  readonly selecting = input(false);
  readonly selected = input(false);
  readonly locked = input(false);
  readonly holdable = input(false);

  readonly pressStarted = output();
  readonly pressEnded = output();
  readonly chosen = output<Event>();

  protected onContextMenu(event: Event): void {
    if (this.holdable()) {
      event.preventDefault();
    }
  }
}
