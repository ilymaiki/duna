import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Currency, MoneyFormat } from '../../../../data/models';
import { formatMoney } from '../../../../data/values/money/amount';
import { categoryColorVar } from '../../../../data/values/color/color';
import { Icon } from '../../../../shared/icon/icon';
import type { BreakdownItem } from './breakdown';

@Component({
  imports: [Icon],
  selector: 'dn-category-breakdown',
  styleUrl: './category-breakdown.scss',
  templateUrl: './category-breakdown.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryBreakdown {
  readonly items = input.required<readonly BreakdownItem[]>();
  readonly currency = input.required<Currency>();
  readonly moneyFormat = input<MoneyFormat>('comma');

  protected readonly rows = computed(() =>
    this.items().map((item) => ({
      id: item.category.id,
      name: item.category.name,
      icon: item.category.icon,
      colorVar: categoryColorVar(item.category.color),
      total: formatMoney(item.totalCents, this.currency(), this.moneyFormat()),
      percent: item.percent,
      status: item.status,
      limit:
        item.limitCents === null
          ? null
          : formatMoney(item.limitCents, this.currency(), this.moneyFormat()),
      limitPercent: item.limitPercent,
      barPercent: Math.min(100, item.limitPercent ?? 0),
    })),
  );
}
