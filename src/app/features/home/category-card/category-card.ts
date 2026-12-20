import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatMoney } from '../../../data/amount';
import type { Currency } from '../../../data/models';
import { Icon } from '../../../shared/icon/icon';
import type { CategorySummary } from '../month-summary';
import { categoryColorVar } from '../../../data/color';

@Component({
  imports: [Icon],
  selector: 'dn-category-card',
  styleUrl: './category-card.scss',
  templateUrl: './category-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryCard {
  readonly category = input.required<CategorySummary>();
  readonly currency = input.required<Currency>();
  readonly bare = input(false);
  readonly compact = input(false);
  readonly editing = input(false);

  protected readonly colorVar = computed(() => categoryColorVar(this.category().color));
  protected readonly spent = computed(() =>
    formatMoney(this.category().spentCents, this.currency()),
  );
  protected readonly limit = computed(() => {
    const limitCents = this.category().limitCents;
    return limitCents === null ? null : formatMoney(limitCents, this.currency());
  });
  protected readonly remaining = computed(() => {
    const remainingCents = this.category().remainingCents;
    if (remainingCents === null) {
      return null;
    }
    const over = remainingCents < 0;
    const amount = formatMoney(Math.abs(remainingCents), this.currency());
    return { over, text: over ? `Te has pasado ${amount}` : `Quedan ${amount}` };
  });
  protected readonly barPercent = computed(() => Math.min(100, this.category().percent ?? 0));
  protected readonly statusText = computed(() => {
    const status = this.category().status;
    if (status === 'warning') return 'Cerca del límite';
    if (status === 'danger') return 'Límite superado';
    return null;
  });
}
