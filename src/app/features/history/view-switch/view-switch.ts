import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { HistoryView } from '../history-query';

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
}
