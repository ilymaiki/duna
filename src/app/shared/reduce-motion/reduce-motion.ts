import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { DataStore } from '../../data/data-store';

export const REDUCE_MOTION_CLASS = 'reduce-motion';

const SYSTEM_QUERY = '(prefers-reduced-motion: reduce)';

@Injectable({ providedIn: 'root' })
export class ReduceMotion {
  private readonly store = inject(DataStore);
  private readonly systemReduces = signal(false);

  readonly system = this.systemReduces.asReadonly();
  readonly setting = computed(() => this.store.data()?.settings.reduceMotion ?? false);
  readonly active = computed(() => this.system() || this.setting());

  constructor() {
    const document = inject(DOCUMENT);
    const query = document.defaultView?.matchMedia?.(SYSTEM_QUERY);
    if (query) {
      this.systemReduces.set(query.matches);
      const onChange = (event: MediaQueryListEvent): void => this.systemReduces.set(event.matches);
      query.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
    }

    effect(() => {
      document.documentElement.classList.toggle(REDUCE_MOTION_CLASS, this.active());
    });
  }
}
