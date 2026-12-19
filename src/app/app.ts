import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { filter, map } from 'rxjs';
import { AppHeader } from './shared/app-header/app-header';
import { TabBar } from './shared/tab-bar/tab-bar';

export type Frame = 'tabs' | 'full';

export function frameFor(url: string): Frame {
  return url.split(/[?#]/)[0] === '/welcome' ? 'full' : 'tabs';
}

@Component({
  imports: [RouterOutlet, AppHeader, TabBar],
  selector: 'dn-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);

  protected readonly frame = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => frameFor(event.urlAfterRedirects)),
    ),
    { initialValue: null },
  );

  constructor() {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const handle = CapacitorApp.addListener('backButton', () => {
      const url = this.router.url;
      if (url !== '/' && frameFor(url) === 'tabs') {
        void this.router.navigateByUrl('/');
      } else {
        void CapacitorApp.exitApp();
      }
    });

    inject(DestroyRef).onDestroy(() => {
      handle.then((h) => h.remove()).catch(() => undefined);
    });
  }
}
