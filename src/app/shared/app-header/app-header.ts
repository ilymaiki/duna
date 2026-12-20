import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '../icon/icon';
import { isoDate } from '../../data/values/date';
import { todayLabel } from './today-label';

@Component({
  imports: [Icon],
  selector: 'dn-app-header',
  styleUrl: './app-header.scss',
  templateUrl: './app-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeader {
  private readonly today = new Date();

  protected readonly todayText = todayLabel(this.today);
  protected readonly todayIso = isoDate(this.today);
}
