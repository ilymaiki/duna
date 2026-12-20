import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { CategoryColor } from '../../../data/models';
import { Icon } from '../../../shared/icon/icon';
import { CATEGORY_ICONS, type CategoryIcon } from '../../../shared/icon/icons';
import { categoryColorVar } from '../../../data/values/color';

export const ICON_LABELS: Record<CategoryIcon, string> = {
  home: 'Hogar',
  food: 'Comida',
  transport: 'Transporte',
  leisure: 'Ocio',
  health: 'Salud',
  shopping: 'Compras',
  clothes: 'Ropa',
  education: 'Educación',
  travel: 'Viajes',
  gift: 'Regalos',
  pets: 'Mascotas',
  other: 'Otros',
};

let nextId = 0;

@Component({
  imports: [Icon],
  selector: 'dn-icon-picker',
  styleUrl: './icon-picker.scss',
  templateUrl: './icon-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconPicker {
  readonly value = input.required<CategoryIcon>();
  readonly color = input.required<CategoryColor>();
  readonly valueChange = output<CategoryIcon>();

  protected readonly groupName = `icon-picker-${nextId++}`;
  protected readonly options = CATEGORY_ICONS.map((icon) => ({ icon, label: ICON_LABELS[icon] }));
  protected readonly colorVar = computed(() => categoryColorVar(this.color()));

  protected select(icon: CategoryIcon): void {
    this.valueChange.emit(icon);
  }
}
