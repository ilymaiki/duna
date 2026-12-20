import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  Injector,
  input,
  output,
  signal,
  computed,
} from '@angular/core';
import { Icon } from '../icon/icon';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  // Shorter text for the closed control, if the full label would not fit next to its title.
  readonly short?: string;
}

let nextId = 0;

@Component({
  selector: 'dn-select',
  imports: [Icon],
  styleUrl: './select.scss',
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class Select {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  readonly options = input.required<readonly SelectOption[]>();
  readonly value = input.required<string>();
  /** Id of the visible label that names this control. */
  readonly labelledby = input.required<string>();
  /** Extra closed-control texts the width must fit, so several selects can share one width. */
  readonly sizeWith = input<readonly string[]>([]);
  readonly changed = output<string>();

  protected readonly triggerId = `dn-select-${nextId++}`;
  protected readonly open = signal(false);
  protected readonly current = computed(
    () => this.options().find((option) => option.value === this.value()) ?? this.options()[0],
  );

  protected readonly sizerTexts = computed(() => [
    ...new Set([
      ...this.options().map((option) => option.short ?? option.label),
      ...this.sizeWith(),
    ]),
  ]);

  protected toggle(): void {
    if (this.open()) {
      this.close(false);
    } else {
      this.show();
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.show();
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = this.items();
    const index = items.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        items[Math.min(index + 1, items.length - 1)]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        items[Math.max(index - 1, 0)]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (index >= 0) {
          this.choose(this.options()[index]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
        break;
      case 'Tab':
        this.close(false);
        break;
    }
  }

  protected choose(option: SelectOption): void {
    if (option.value !== this.value()) {
      this.changed.emit(option.value);
    }
    this.close(true);
  }

  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  private show(): void {
    this.open.set(true);
    afterNextRender(
      () => {
        const items = this.items();
        const selected = this.options().findIndex((option) => option.value === this.value());
        items[Math.max(selected, 0)]?.focus();
      },
      { injector: this.injector },
    );
  }

  private close(refocus: boolean): void {
    this.open.set(false);
    if (refocus) {
      this.host.nativeElement.querySelector<HTMLElement>('button')?.focus();
    }
  }

  private items(): HTMLElement[] {
    return Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[role="option"]'));
  }
}
