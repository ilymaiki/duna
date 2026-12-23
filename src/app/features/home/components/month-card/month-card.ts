import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';
import type { BarSegment } from './month-card-segments';

export interface MonthCardBudget {
  over: boolean;
  label: string;
  amount: string;
  limit: string;
}

@Component({
  imports: [CategoryColorPipe],
  selector: 'dn-month-card',
  styleUrl: './month-card.scss',
  templateUrl: './month-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonthCard {
  readonly title = input.required<string>();
  readonly total = input<string | null>(null);
  readonly today = input<string | null>(null);
  readonly budget = input<MonthCardBudget | null>(null);
  readonly segments = input<readonly BarSegment[]>([]);
}
