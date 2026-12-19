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
  withViewTransitions,
  type ViewTransitionsFeatureOptions,
} from '@angular/router';
import { routes } from './app.routes';
import { DataStore } from './data/data-store';
import { ReduceMotion } from './shared/reduce-motion/reduce-motion';

registerLocaleData(localeEs);

export const WELCOME_TRANSITION_CLASS = 'welcome-transition';

export const VIEW_TRANSITION_OPTIONS: ViewTransitionsFeatureOptions = {
  skipInitialTransition: true,
  onViewTransitionCreated: ({ transition, from }) => {
    if (inject(ReduceMotion).active()) {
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
    }),
    { provide: LOCALE_ID, useValue: 'es-ES' },
  ],
};
