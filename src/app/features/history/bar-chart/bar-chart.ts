import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { Bar } from '../bars';

@Component({
  selector: 'dn-bar-chart',
  styleUrl: './bar-chart.scss',
  templateUrl: './bar-chart.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarChart {
  readonly bars = input.required<readonly Bar[]>();
  readonly selectedKey = input<string | null>(null);
  readonly barSelected = output<string>();

  protected readonly heights = computed(() => {
    const bars = this.bars();
    const max = bars.reduce((highest, bar) => Math.max(highest, bar.totalCents), 0);
    return bars.map((bar) => (max > 0 ? (bar.totalCents / max) * 100 : 0));
  });
}
