import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DataStore } from '../../data/data-store';
import { createDefaultData } from '../../data/default-data';
import type { AppData, Theme } from '../../data/models';
import { ReduceMotion } from '../reduce-motion/reduce-motion';
import { AppTheme, THEME_TRANSITION_CLASS } from './theme';

type ChangeListener = (event: MediaQueryListEvent) => void;

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<ChangeListener>();
  const query = {
    matches,
    media: '(prefers-color-scheme: dark)',
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: ChangeListener) =>
      listeners.delete(listener),
    ),
  };
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: vi.fn(() => query),
  });
  const change = (next: boolean) => {
    query.matches = next;
    listeners.forEach((listener) => listener({ matches: next } as MediaQueryListEvent));
  };
  return { query, change };
}

function setup(theme: Theme | null, systemDark: boolean, reduce = false) {
  const media = mockMatchMedia(systemDark);
  let initial: AppData | null = null;
  if (theme !== null) {
    initial = createDefaultData();
    initial.settings.theme = theme;
  }
  const data = signal<AppData | null>(initial);
  TestBed.configureTestingModule({
    providers: [
      { provide: DataStore, useValue: { data } },
      { provide: ReduceMotion, useValue: { active: signal(reduce) } },
    ],
  });
  const appTheme = TestBed.inject(AppTheme);
  TestBed.tick();
  const setSetting = (value: Theme) => {
    data.update((d) => (d === null ? d : { ...d, settings: { ...d.settings, theme: value } }));
    TestBed.tick();
  };
  return { appTheme, media, setSetting };
}

describe('AppTheme', () => {
  afterEach(() => {
    delete document.documentElement.dataset['theme'];
    document.documentElement.classList.remove(THEME_TRANSITION_CLASS);
    delete (document as { startViewTransition?: unknown }).startViewTransition;
  });

  function mockViewTransition() {
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const start = vi.fn((callback: () => void) => {
      callback();
      return { finished };
    });
    (document as unknown as { startViewTransition: unknown }).startViewTransition = start;
    return { start, finish };
  }

  describe('animation', () => {
    it('does not animate the first tone, applied when the saved data is read', () => {
      const vt = mockViewTransition();
      setup('dark', false);
      expect(vt.start).not.toHaveBeenCalled();
      expect(document.documentElement.dataset['theme']).toBe('dark');
    });

    it('cross-fades when the tone changes afterwards, then removes its class', async () => {
      const vt = mockViewTransition();
      const { setSetting } = setup('light', false);
      setSetting('dark');
      expect(vt.start).toHaveBeenCalledTimes(1);
      expect(document.documentElement.dataset['theme']).toBe('dark');
      expect(document.documentElement.classList.contains(THEME_TRANSITION_CLASS)).toBe(true);
      vt.finish();
      await Promise.resolve();
      await Promise.resolve();
      expect(document.documentElement.classList.contains(THEME_TRANSITION_CLASS)).toBe(false);
    });

    it('does not animate when the resolved tone stays the same', () => {
      const vt = mockViewTransition();
      const { setSetting } = setup('light', false);
      setSetting('system');
      expect(vt.start).not.toHaveBeenCalled();
    });

    it('does not animate with reduced motion, but still changes the tone', () => {
      const vt = mockViewTransition();
      const { setSetting } = setup('light', false, true);
      setSetting('dark');
      expect(vt.start).not.toHaveBeenCalled();
      expect(document.documentElement.dataset['theme']).toBe('dark');
    });
  });

  it('follows the system while the data is loading', () => {
    const { appTheme } = setup(null, true);
    expect(appTheme.setting()).toBe('system');
    expect(appTheme.resolved()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('uses the light tone when the system is light', () => {
    const { appTheme } = setup('system', false);
    expect(appTheme.resolved()).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('ignores the system when a tone is chosen', () => {
    expect(setup('light', true).appTheme.resolved()).toBe('light');
  });

  it('stays dark when dark is chosen and the system is light', () => {
    expect(setup('dark', false).appTheme.resolved()).toBe('dark');
  });

  it('changes the attribute when the setting changes', () => {
    const { setSetting } = setup('light', false);
    setSetting('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    setSetting('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('follows the system when it changes, only in system mode', () => {
    const { appTheme, media, setSetting } = setup('system', false);
    media.change(true);
    TestBed.tick();
    expect(appTheme.resolved()).toBe('dark');
    setSetting('light');
    media.change(false);
    media.change(true);
    TestBed.tick();
    expect(appTheme.resolved()).toBe('light');
  });
});
