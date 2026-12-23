import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Currency, MoneyFormat } from '../../../../data/models';
import { Button } from '../../../../shared/button/button';
import { Icon } from '../../../../shared/icon/icon';
import { CategoryCard } from '../../../categories/components/category-card/category-card';
import type { CategorySummary } from '../../../../data/categories/month-summary';

export interface ShortcutRemoval {
  id: string;
  left: Promise<unknown>;
  restore: () => void;
}

export interface ShortcutMove {
  previousIndex: number;
  currentIndex: number;
}

function playRemoval(row: HTMLElement): Animation | null {
  if (typeof row.animate !== 'function') {
    return null;
  }
  const style = getComputedStyle(row);
  const gap = parseFloat(getComputedStyle(row.parentElement ?? row).rowGap) || 0;
  const duration =
    parseFloat(style.getPropertyValue('--dn-sys-duration-6')) *
    (style.getPropertyValue('--dn-sys-duration-6').trim().endsWith('ms') ? 0.8 : 800);
  if (!duration) {
    return null;
  }
  row.style.overflow = 'hidden';
  return row.animate(
    [
      { opacity: 1, blockSize: `${row.offsetHeight}px`, marginBlockStart: '0px' },
      { opacity: 0, offset: 0.45 },
      { opacity: 0, blockSize: '0px', marginBlockStart: `${-gap}px` },
    ],
    { duration, easing: 'ease-out', fill: 'forwards' },
  );
}

@Component({
  imports: [Button, CdkDrag, CdkDragHandle, CdkDropList, CategoryCard, Icon, RouterLink],
  selector: 'dn-shortcut-list',
  styleUrl: './shortcut-list.scss',
  templateUrl: './shortcut-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShortcutList {
  readonly cards = input.required<readonly CategorySummary[]>();
  readonly currency = input.required<Currency>();
  readonly moneyFormat = input<MoneyFormat>('comma');
  readonly editing = input(false);
  readonly saving = input(false);
  readonly added = input<readonly string[]>([]);

  readonly removed = output<ShortcutRemoval>();
  readonly moved = output<ShortcutMove>();
  readonly entered = output<string>();

  protected drop(event: CdkDragDrop<unknown>): void {
    this.moved.emit(event);
  }

  protected remove(category: CategorySummary, row: HTMLElement): void {
    if (this.saving()) {
      return;
    }
    const leaving = playRemoval(row);
    this.removed.emit({
      id: category.id,
      left: Promise.resolve(leaving?.finished).catch(() => undefined),
      restore: () => {
        leaving?.cancel();
        row.style.removeProperty('overflow');
      },
    });
  }
}
