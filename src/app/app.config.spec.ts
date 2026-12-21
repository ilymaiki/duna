import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ViewTransitionsFeatureOptions } from '@angular/router';
import { VIEW_TRANSITION_OPTIONS, WELCOME_TRANSITION_CLASS } from './app.config';
import { ReduceMotion } from './shared/reduce-motion/reduce-motion';

type TransitionInfo = Parameters<
  NonNullable<ViewTransitionsFeatureOptions['onViewTransitionCreated']>
>[0];

const snapshot = (path: string) => ({
  firstChild: { routeConfig: { path: '' }, firstChild: { routeConfig: { path } } },
});

function runTransition(active: boolean, fromPath = '', toPath = '') {
  const options = VIEW_TRANSITION_OPTIONS;
  TestBed.configureTestingModule({
    providers: [{ provide: ReduceMotion, useValue: { active: signal(active) } }],
  });
  const skipTransition = vi.fn();
  let finish!: () => void;
  const finished = new Promise<void>((resolve) => (finish = resolve));
  TestBed.runInInjectionContext(() =>
    options.onViewTransitionCreated!({
      transition: { skipTransition, finished } as unknown as ViewTransition,
      from:
        fromPath === 'welcome'
          ? { firstChild: { routeConfig: { path: fromPath } } }
          : snapshot(fromPath),
      to: snapshot(toPath),
    } as unknown as TransitionInfo),
  );
  return { options, skipTransition, finish, finished };
}

const rootClasses = () => document.documentElement.classList;

describe('appConfig view transitions', () => {
  afterEach(() => rootClasses().remove(WELCOME_TRANSITION_CLASS));

  it('skips the first transition', () => {
    const { options } = runTransition(false);
    expect(options.skipInitialTransition).toBe(true);
  });

  it('keeps the fade when motion is not reduced', () => {
    const { skipTransition } = runTransition(false, '', 'history');
    expect(skipTransition).not.toHaveBeenCalled();
    expect(rootClasses().contains(WELCOME_TRANSITION_CLASS)).toBe(false);
  });

  it('skips the fade when only the url changes within the same screen', () => {
    const { skipTransition } = runTransition(false, '', '');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when entering the add expense modal', () => {
    const { skipTransition } = runTransition(false, '', 'expenses/new');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when leaving the add expense modal', () => {
    const { skipTransition } = runTransition(false, 'expenses/new', '');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when entering a modal route', () => {
    const { skipTransition } = runTransition(false, '', 'categories/:id');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when leaving a modal route', () => {
    const { skipTransition } = runTransition(false, 'categories/new', '');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when entering the expense detail', () => {
    const { skipTransition } = runTransition(false, '', 'expenses/:id');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when leaving the expense detail', () => {
    const { skipTransition } = runTransition(false, 'expenses/:id', '');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when going from the detail to the edit modal', () => {
    const { skipTransition } = runTransition(false, 'expenses/:id', 'expenses/:id/edit');
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('skips the fade when motion is reduced', () => {
    const { skipTransition } = runTransition(true);
    expect(skipTransition).toHaveBeenCalledTimes(1);
  });

  it('marks the transition that leaves the welcome screen until it finishes', async () => {
    const { skipTransition, finish, finished } = runTransition(false, 'welcome');
    expect(skipTransition).not.toHaveBeenCalled();
    expect(rootClasses().contains(WELCOME_TRANSITION_CLASS)).toBe(true);
    finish();
    await finished;
    await Promise.resolve();
    expect(rootClasses().contains(WELCOME_TRANSITION_CLASS)).toBe(false);
  });

  it('skips the welcome transition too when motion is reduced', () => {
    const { skipTransition } = runTransition(true, 'welcome');
    expect(skipTransition).toHaveBeenCalledTimes(1);
    expect(rootClasses().contains(WELCOME_TRANSITION_CLASS)).toBe(false);
  });
});
