import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DataStore } from '../../data/data-store';
import { createDefaultData } from '../../data/storage/default-data';
import type { AppData } from '../../data/models';
import { REDUCE_MOTION_CLASS, ReduceMotion } from './reduce-motion';

type ChangeListener = (event: MediaQueryListEvent) => void;

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<ChangeListener>();
  const query = {
    matches,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: ChangeListener) =>
      listeners.delete(listener),
    ),
  };
  const matchMedia = vi.fn(() => query);
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMedia,
  });
  const change = (next: boolean) => {
    query.matches = next;
    listeners.forEach((listener) => listener({ matches: next } as MediaQueryListEvent));
  };
  return { matchMedia, query, change };
}

function setup(reduceMotion: boolean | null) {
  let initial: AppData | null = null;
  if (reduceMotion !== null) {
    initial = createDefaultData();
    initial.settings.reduceMotion = reduceMotion;
  }
  const data = signal<AppData | null>(initial);
  TestBed.configureTestingModule({ providers: [{ provide: DataStore, useValue: { data } }] });
  const motion = TestBed.inject(ReduceMotion);
  TestBed.tick();
  const setSetting = (value: boolean) => {
    data.update((d) =>
      d === null ? d : { ...d, settings: { ...d.settings, reduceMotion: value } },
    );
    TestBed.tick();
  };
  return { motion, data, setSetting };
}

function htmlHasClass(): boolean {
  return document.documentElement.classList.contains(REDUCE_MOTION_CLASS);
}

describe('ReduceMotion', () => {
  const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  afterEach(() => {
    document.documentElement.classList.remove(REDUCE_MOTION_CLASS);
    if (original) {
      Object.defineProperty(window, 'matchMedia', original);
    } else {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
  });

  it('is off when neither the phone nor the app asks for it', () => {
    mockMatchMedia(false);
    const { motion } = setup(false);
    expect(motion.system()).toBe(false);
    expect(motion.setting()).toBe(false);
    expect(motion.active()).toBe(false);
    expect(htmlHasClass()).toBe(false);
  });

  it('is on with only the app setting', () => {
    mockMatchMedia(false);
    const { motion } = setup(true);
    expect(motion.system()).toBe(false);
    expect(motion.setting()).toBe(true);
    expect(motion.active()).toBe(true);
    expect(htmlHasClass()).toBe(true);
  });

  it('is on with only the phone setting, without touching the saved value', () => {
    const { matchMedia } = mockMatchMedia(true);
    const { motion, data } = setup(false);
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
    expect(motion.system()).toBe(true);
    expect(motion.setting()).toBe(false);
    expect(motion.active()).toBe(true);
    expect(htmlHasClass()).toBe(true);
    expect(data()?.settings.reduceMotion).toBe(false);
  });

  it('is on with both', () => {
    mockMatchMedia(true);
    const { motion } = setup(true);
    expect(motion.system()).toBe(true);
    expect(motion.setting()).toBe(true);
    expect(motion.active()).toBe(true);
    expect(htmlHasClass()).toBe(true);
  });

  it('reads the setting as off while there is no data', () => {
    mockMatchMedia(false);
    const { motion } = setup(null);
    expect(motion.setting()).toBe(false);
    expect(motion.active()).toBe(false);
    expect(htmlHasClass()).toBe(false);
  });

  it('follows the app setting and updates the class on <html>', () => {
    mockMatchMedia(false);
    const { motion, setSetting } = setup(false);
    setSetting(true);
    expect(motion.active()).toBe(true);
    expect(htmlHasClass()).toBe(true);
    setSetting(false);
    expect(motion.active()).toBe(false);
    expect(htmlHasClass()).toBe(false);
  });

  it('follows the phone when its setting changes, without touching the saved value', () => {
    const { change } = mockMatchMedia(false);
    const { motion, data } = setup(false);
    change(true);
    TestBed.tick();
    expect(motion.system()).toBe(true);
    expect(motion.active()).toBe(true);
    expect(htmlHasClass()).toBe(true);
    expect(data()?.settings.reduceMotion).toBe(false);
    change(false);
    TestBed.tick();
    expect(motion.system()).toBe(false);
    expect(motion.active()).toBe(false);
    expect(htmlHasClass()).toBe(false);
  });

  it('keeps the app setting on when the phone turns its own off', () => {
    const { change } = mockMatchMedia(true);
    const { motion } = setup(true);
    change(false);
    TestBed.tick();
    expect(motion.system()).toBe(false);
    expect(motion.active()).toBe(true);
    expect(htmlHasClass()).toBe(true);
  });

  it('treats a phone without matchMedia as not asking', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const { motion } = setup(false);
    expect(motion.system()).toBe(false);
    expect(motion.active()).toBe(false);
    expect(htmlHasClass()).toBe(false);
  });
});
