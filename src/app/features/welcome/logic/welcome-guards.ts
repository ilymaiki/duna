import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { DataStore, type DataStatus } from '../../../data/data-store';
import type { AppData } from '../../../data/models';

export function needsWelcome(status: DataStatus, data: AppData | null): boolean {
  return status === 'ready' && data !== null && !data.settings.welcomed;
}

export const requireWelcome: CanActivateFn = () => {
  const store = inject(DataStore);
  return needsWelcome(store.status(), store.data()) ? inject(Router).parseUrl('/welcome') : true;
};

export const onlyBeforeWelcome: CanActivateFn = () => {
  const store = inject(DataStore);
  return needsWelcome(store.status(), store.data()) ? true : inject(Router).parseUrl('/');
};
