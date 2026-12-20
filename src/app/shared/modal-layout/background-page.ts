import { DestroyRef, Injectable, inject, signal, type Type } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { isDialogUrl } from '../dialog/open-dialogs';

export function leafComponent(snapshot: ActivatedRouteSnapshot): Type<unknown> | null {
  let current = snapshot;
  while (current.firstChild) {
    current = current.firstChild;
  }
  return typeof current.component === 'function' ? current.component : null;
}

@Injectable({ providedIn: 'root' })
export class BackgroundPage {
  private readonly router = inject(Router);
  private page: Type<unknown> | null = null;

  readonly url = signal<string | null>(null);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((event) => {
        if (!isDialogUrl(event.urlAfterRedirects)) {
          this.url.set(event.urlAfterRedirects);
          this.page = leafComponent(this.router.routerState.snapshot.root);
        }
      });
  }

  current(): Type<unknown> | null {
    return this.page;
  }
}
