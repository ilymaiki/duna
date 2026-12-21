import { DOCUMENT, registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import {
  ApplicationConfig,
  inject,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  type ActivatedRouteSnapshot,
  withViewTransitions,
  type ViewTransitionsFeatureOptions,
} from '@angular/router';
import { REMOVE_STYLES_ON_COMPONENT_DESTROY } from '@angular/platform-browser';
import { routes } from './app.routes';
import { DataStore } from './data/data-store';
import { ReduceMotion } from './shared/reduce-motion/reduce-motion';
import { AppTheme } from './shared/theme/theme';

registerLocaleData(localeEs);

export const WELCOME_TRANSITION_CLASS = 'welcome-transition';

const MODAL_ROUTE_PATHS = new Set([
  'categories/new',
  'categories/:id',
  'categories/:id/edit',
  'expenses/new',
  'expenses/:id',
  'expenses/:id/edit',
]);

function leafPath(snapshot: ActivatedRouteSnapshot): string | undefined {
  let current = snapshot;
  while (current.firstChild) {
    current = current.firstChild;
  }
  return current.routeConfig?.path;
}

function isModalRoute(snapshot: ActivatedRouteSnapshot): boolean {
  const path = leafPath(snapshot);
  return path !== undefined && MODAL_ROUTE_PATHS.has(path);
}

export const VIEW_TRANSITION_OPTIONS: ViewTransitionsFeatureOptions = {
  skipInitialTransition: true,
  onViewTransitionCreated: ({ transition, from, to }) => {
    // A dialog animates itself; the view transition would paint the header above its darkened backdrop.
    // Same screen (only the url changes, e.g. Home clearing ?edit=1&add=1): the header and the tab bar
    // would be painted above the backdrop of a dialog that is still opening.
    const samePage = leafPath(from) === leafPath(to);
    if (inject(ReduceMotion).active() || samePage || isModalRoute(from) || isModalRoute(to)) {
      transition.skipTransition();
      return;
    }
    if (from.firstChild?.routeConfig?.path === 'welcome') {
      const root = inject(DOCUMENT).documentElement;
      root.classList.add(WELCOME_TRANSITION_CLASS);
      transition.finished.finally(() => root.classList.remove(WELCOME_TRANSITION_CLASS));
    }
  },
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withViewTransitions(VIEW_TRANSITION_OPTIONS)),
    provideAppInitializer(() => inject(DataStore).load()),
    provideAppInitializer(() => {
      inject(ReduceMotion);
      inject(AppTheme);
    }),
    { provide: LOCALE_ID, useValue: 'es-ES' },
    // A dialog that is leaving is a copy of the DOM: it needs the styles of the components already destroyed.
    { provide: REMOVE_STYLES_ON_COMPONENT_DESTROY, useValue: false },
  ],
};
