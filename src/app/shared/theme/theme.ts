import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, effect, inject, Injectable, signal } from '@angular/core';
import { DataStore } from '../../data/data-store';
import type { Theme } from '../../data/models';
import { ReduceMotion } from '../reduce-motion/reduce-motion';

export type ResolvedTheme = 'light' | 'dark';

export const THEME_TRANSITION_CLASS = 'theme-transition';

const SYSTEM_QUERY = '(prefers-color-scheme: dark)';

@Injectable({ providedIn: 'root' })
export class AppTheme {
  private readonly store = inject(DataStore);
  private readonly motion = inject(ReduceMotion);
  private readonly systemIsDark = signal(false);
  private savedToneRead = false;
  private applied: ResolvedTheme | null = null;

  readonly setting = computed<Theme>(() => this.store.data()?.settings.theme ?? 'dark');
  readonly resolved = computed<ResolvedTheme>(() => {
    const setting = this.setting();
    if (setting === 'system') {
      return this.systemIsDark() ? 'dark' : 'light';
    }
    return setting;
  });

  constructor() {
    const document = inject(DOCUMENT);
    const query = document.defaultView?.matchMedia?.(SYSTEM_QUERY);
    if (query) {
      this.systemIsDark.set(query.matches);
      const onChange = (event: MediaQueryListEvent): void => this.systemIsDark.set(event.matches);
      query.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
    }

    effect(() => {
      const resolved = this.resolved();
      const ready = this.store.data() !== null;
      const animate =
        this.savedToneRead &&
        ready &&
        this.applied !== null &&
        this.applied !== resolved &&
        !this.motion.active();
      this.savedToneRead = ready;
      this.applied = resolved;
      const apply = (): void => this.apply(document, resolved);
      const start = (
        document as Document & { startViewTransition?: (cb: () => void) => ViewTransition }
      ).startViewTransition;
      if (animate && start) {
        const root = document.documentElement;
        root.classList.add(THEME_TRANSITION_CLASS);
        const transition = start.call(document, apply);
        transition.finished.finally(() => root.classList.remove(THEME_TRANSITION_CLASS));
      } else {
        apply();
      }
    });
  }

  private apply(document: Document, resolved: ResolvedTheme): void {
    const root = document.documentElement;
    root.dataset['theme'] = resolved;
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', resolved);
    const background = document.defaultView
      ?.getComputedStyle(root)
      .getPropertyValue('--dn-sys-color-background')
      .trim();
    if (background) {
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
    }
  }
}
