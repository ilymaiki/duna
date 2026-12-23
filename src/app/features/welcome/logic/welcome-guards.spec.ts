import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  UrlTree,
  type ActivatedRouteSnapshot,
  type RouterStateSnapshot,
} from '@angular/router';
import { DataStore, type DataStatus } from '../../../data/data-store';
import { createDefaultData } from '../../../data/storage/default-data';
import type { AppData } from '../../../data/models';
import { needsWelcome, onlyBeforeWelcome, requireWelcome } from './welcome-guards';

describe('needsWelcome', () => {
  it('is true only with loaded data before the welcome is done', () => {
    expect(needsWelcome('ready', createDefaultData())).toBe(true);
  });

  it('is false once the welcome is done, with or without a name', () => {
    const data = createDefaultData();
    data.settings.welcomed = true;
    expect(needsWelcome('ready', data)).toBe(false);
    data.settings.name = 'Ana';
    expect(needsWelcome('ready', data)).toBe(false);
  });

  it('is false while loading or with unreadable data', () => {
    expect(needsWelcome('loading', null)).toBe(false);
    expect(needsWelcome('error', null)).toBe(false);
  });
});

function runGuard(
  guard: typeof requireWelcome,
  status: DataStatus,
  data: AppData | null,
): ReturnType<typeof requireWelcome> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: { status: signal(status), data: signal(data) } },
    ],
  });
  return TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
}

function welcomed(name: string): AppData {
  const data = createDefaultData();
  data.settings.welcomed = true;
  data.settings.name = name;
  return data;
}

function urlOf(result: unknown): string {
  expect(result).toBeInstanceOf(UrlTree);
  return TestBed.inject(Router).serializeUrl(result as UrlTree);
}

describe('requireWelcome', () => {
  it('sends to the welcome screen before it is done', () => {
    expect(urlOf(runGuard(requireWelcome, 'ready', createDefaultData()))).toBe('/welcome');
  });

  it('lets in once it is done, even without a name', () => {
    expect(runGuard(requireWelcome, 'ready', welcomed(''))).toBe(true);
  });

  it('sends to the welcome screen a saved name that has not gone through it', () => {
    const data = createDefaultData();
    data.settings.name = 'Ana';
    expect(urlOf(runGuard(requireWelcome, 'ready', data))).toBe('/welcome');
  });

  it('lets in while loading or with unreadable data', () => {
    expect(runGuard(requireWelcome, 'loading', null)).toBe(true);
    TestBed.resetTestingModule();
    expect(runGuard(requireWelcome, 'error', null)).toBe(true);
  });
});

describe('onlyBeforeWelcome', () => {
  it('opens the welcome screen before it is done', () => {
    expect(runGuard(onlyBeforeWelcome, 'ready', createDefaultData())).toBe(true);
  });

  it('goes back to Inicio once it is done, with or without a name', () => {
    expect(urlOf(runGuard(onlyBeforeWelcome, 'ready', welcomed('')))).toBe('/');
    TestBed.resetTestingModule();
    expect(urlOf(runGuard(onlyBeforeWelcome, 'ready', welcomed('Ana')))).toBe('/');
  });

  it('never opens it with unreadable data', () => {
    expect(urlOf(runGuard(onlyBeforeWelcome, 'error', null))).toBe('/');
  });
});
