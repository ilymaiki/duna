import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { HistoryView } from '../../logic/history-query';

interface ViewOption {
  readonly view: HistoryView;
  readonly label: string;
}

@Component({
  selector: 'dn-view-switch',
  styleUrl: './view-switch.scss',
  templateUrl: './view-switch.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewSwitch {
  readonly view = input.required<HistoryView>();
  readonly selected = output<HistoryView>();

  protected readonly options: readonly ViewOption[] = [
    { view: 'days', label: 'Días' },
    { view: 'week', label: 'Semana' },
    { view: 'month', label: 'Mes' },
    { view: 'year', label: 'Año' },
  ];

  protected readonly selectedIndex = computed(() =>
    this.options.findIndex((option) => option.view === this.view()),
  );
}
