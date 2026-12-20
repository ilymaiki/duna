import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import {
  daysInMonth,
  firstWeekdayIndex,
  isoDate,
  isValidIsoDate,
  shiftMonth,
} from '../../data/values/date';
import { Button } from '../button/button';
import { Dialog } from '../dialog/dialog';
import { Icon } from '../icon/icon';

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

interface Cell {
  iso: string;
  day: number;
  selected: boolean;
  today: boolean;
  disabled: boolean;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function monthOf(iso: string): [number, number] {
  const [year, month] = iso.split('-').map(Number);
  return [year, month];
}

@Component({
  selector: 'dn-date-picker',
  imports: [Button, Dialog, Icon],
  styleUrl: './date-picker.scss',
  templateUrl: './date-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatePicker {
  readonly open = input(false);
  readonly value = input('');
  readonly max = input(isoDate(new Date()));

  readonly closed = output<void>();
  readonly chosen = output<string>();

  protected readonly weekdays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  private readonly anchor = computed(() => {
    const value = this.value();
    return isValidIsoDate(value) && value <= this.max() ? value : this.max();
  });
  protected readonly viewed = linkedSignal<[number, number]>(() => {
    this.open();
    return monthOf(this.anchor());
  });

  protected readonly label = computed(() => {
    const [year, month] = this.viewed();
    return `${MONTHS[month - 1]} ${year}`;
  });
  protected readonly blanks = computed(() => {
    const [year, month] = this.viewed();
    return Array.from({ length: firstWeekdayIndex(year, month) }, (_, index) => index);
  });
  protected readonly cells = computed<Cell[]>(() => {
    const [year, month] = this.viewed();
    const max = this.max();
    const today = isoDate(new Date());
    return Array.from({ length: daysInMonth(year, month) }, (_, index) => {
      const day = index + 1;
      const iso = `${year}-${pad(month)}-${pad(day)}`;
      return {
        iso,
        day,
        selected: iso === this.value(),
        today: iso === today,
        disabled: iso > max,
      };
    });
  });
  protected readonly canGoNext = computed(() => {
    const [year, month] = shiftMonth(...this.viewed(), 1);
    return `${year}-${pad(month)}-01` <= this.max();
  });
  protected readonly canJumpToToday = computed(() => isoDate(new Date()) <= this.max());

  protected step(offset: number): void {
    if (offset > 0 && !this.canGoNext()) {
      return;
    }
    this.viewed.set(shiftMonth(...this.viewed(), offset));
  }

  protected choose(iso: string): void {
    this.chosen.emit(iso);
  }

  protected chooseToday(): void {
    this.chosen.emit(isoDate(new Date()));
  }
}
