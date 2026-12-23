import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import {
  categoryColorVar,
  hexToHsv,
  hsvToHex,
  isCustomColor,
  PRESET_COLORS,
  type Hsv,
} from '../../../../data/values/color/color';
import type { CategoryColor } from '../../../../data/models';

let nextId = 0;

const DEFAULT_CUSTOM = '#e8a05a';
const KEY_STEP = 0.02;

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
  protected readonly options = PRESET_COLORS;
  protected readonly open = signal(false);
  protected readonly hsv = signal<Hsv>(hexToHsv(DEFAULT_CUSTOM));
  protected readonly customValue = computed(() => {
    const value = this.value();
    return isCustomColor(value) ? value : DEFAULT_CUSTOM;
  });
  protected readonly customSelected = computed(() => isCustomColor(this.value()));
  protected readonly hueColor = computed(() => hsvToHex({ h: this.hsv().h, s: 1, v: 1 }));
  protected readonly currentHex = computed(() => hsvToHex(this.hsv()));

  protected colorVar(color: CategoryColor): string {
    return categoryColorVar(color);
  }

  protected select(color: CategoryColor): void {
    this.open.set(false);
    this.valueChange.emit(color);
  }

  protected toggleCustom(): void {
    if (this.open()) {
      this.open.set(false);
      return;
    }
    this.hsv.set(hexToHsv(this.customValue()));
    this.open.set(true);
    this.commit(this.hsv());
  }

  protected onAreaPointer(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    if (event.type === 'pointerdown') {
      target.setPointerCapture(event.pointerId);
    } else if (!target.hasPointerCapture(event.pointerId)) {
      return;
    }
    const rect = target.getBoundingClientRect();
    const s = clamp((event.clientX - rect.left) / rect.width);
    const v = 1 - clamp((event.clientY - rect.top) / rect.height);
    this.commit({ ...this.hsv(), s, v });
  }

  protected onAreaKey(event: KeyboardEvent): void {
    const { s, v } = this.hsv();
    const next =
      event.key === 'ArrowLeft'
        ? { s: clamp(s - KEY_STEP), v }
        : event.key === 'ArrowRight'
          ? { s: clamp(s + KEY_STEP), v }
          : event.key === 'ArrowUp'
            ? { s, v: clamp(v + KEY_STEP) }
            : event.key === 'ArrowDown'
              ? { s, v: clamp(v - KEY_STEP) }
              : null;
    if (next === null) {
      return;
    }
    event.preventDefault();
    this.commit({ ...this.hsv(), ...next });
  }

  protected onHue(event: Event): void {
    const h = Number((event.target as HTMLInputElement).value);
    this.commit({ ...this.hsv(), h });
  }

  private commit(hsv: Hsv): void {
    this.hsv.set(hsv);
    this.valueChange.emit(hsvToHex(hsv));
  }
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}
