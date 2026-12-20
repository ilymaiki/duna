import { inject } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';
import { isDialogUrl, OpenDialogs } from './open-dialogs';

// Waits for the open dialog to play its exit before navigating to another dialog route.
export const leaveDialogs: CanDeactivateFn<unknown> = async (_component, _route, _state, next) => {
  if (isDialogUrl(next.url)) {
    await inject(OpenDialogs).leaveTop();
  }
  return true;
};
