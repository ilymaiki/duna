import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { CategoryColor } from '../../../data/models';

let nextId = 0;

@Component({
  selector: 'dn-color-picker',
  styleUrl: './color-picker.scss',
  templateUrl: './color-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorPicker {
  readonly value = input.required<CategoryColor>();
  readonly valueChange = output<CategoryColor>();

  protected readonly groupName = `color-picker-${nextId++}`;
  protected readonly options: CategoryColor[] = [1, 2, 3, 4, 5, 6, 7, 8];

  protected select(color: CategoryColor): void {
    this.valueChange.emit(color);
  }
}
