import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatMoney } from '../../../data/values/amount';
import type { Currency, MoneyFormat } from '../../../data/models';
import { Icon } from '../../../shared/icon/icon';
import type { CategorySummary } from '../month-summary';
import { categoryColorVar } from '../../../data/values/color';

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
  readonly moneyFormat = input<MoneyFormat>('comma');
  readonly bare = input(false);
  readonly compact = input(false);
  readonly editing = input(false);

  protected readonly colorVar = computed(() => categoryColorVar(this.category().color));
  protected readonly spent = computed(() =>
    formatMoney(this.category().spentCents, this.currency(), this.moneyFormat()),
  );
  protected readonly limit = computed(() => {
    const limitCents = this.category().limitCents;
    return limitCents === null
      ? null
      : formatMoney(limitCents, this.currency(), this.moneyFormat());
  });
  protected readonly remaining = computed(() => {
    const remainingCents = this.category().remainingCents;
    if (remainingCents === null) {
      return null;
    }
    const over = remainingCents < 0;
    const amount = formatMoney(Math.abs(remainingCents), this.currency(), this.moneyFormat());
    return { over, text: over ? `Excedido ${amount}` : `Quedan ${amount}` };
  });
  // Characters of the line under the bar, so the style can fit it in one row.
  protected readonly limitChars = computed(() => {
    const percent = `${this.category().percent} % de ${this.limit()}`;
    return percent.length + (this.remaining()?.text.length ?? 0);
  });
  protected readonly barPercent = computed(() => Math.min(100, this.category().percent ?? 0));
  protected readonly statusText = computed(() => {
    const status = this.category().status;
    if (status === 'warning') return 'Cerca del límite';
    if (status === 'danger') return 'Límite superado';
    return null;
  });
}
