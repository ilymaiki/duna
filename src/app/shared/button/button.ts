import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

@Component({
  selector: 'button[dnButton], a[dnButton]',
  template: '<ng-content />',
  styleUrl: './button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class Button {
  readonly variant = input<'primary' | 'danger' | 'outline' | 'text' | 'icon' | 'row-danger'>(
    'primary',
  );

  protected readonly classes = computed(() => `button button--${this.variant()}`);
}
