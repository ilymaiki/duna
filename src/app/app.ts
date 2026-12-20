import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { filter, map } from 'rxjs';
import { AppHeader } from './shared/app-header/app-header';
import { OpenDialogs } from './shared/dialog/open-dialogs';
import { GoBack } from './shared/go-back/go-back';
import { BackgroundPage } from './shared/modal-layout/background-page';
import { TabBar } from './shared/tab-bar/tab-bar';

export type Frame = 'tabs' | 'full';

export function frameFor(url: string): Frame {
  return url.split(/[?#]/)[0] === '/welcome' ? 'full' : 'tabs';
}

export type BackAction = 'back' | 'home' | 'home-edit' | 'exit';

function isFromHome(url: string): boolean {
  const query = url.split('#')[0].split('?')[1] ?? '';
  return new URLSearchParams(query).get('from') === 'home';
}

export function backAction(url: string): BackAction {
  const path = url.split(/[?#]/)[0];
  if (/^\/categories\/[^/]/.test(path)) {
    return isFromHome(url) ? 'home-edit' : 'back';
  }
  return path !== '/' && frameFor(url) === 'tabs' ? 'home' : 'exit';
}

export type BackResult = BackAction | 'dialog';

export function resolveBack(url: string, dialogs: { closeTop(): boolean }): BackResult {
  return dialogs.closeTop() ? 'dialog' : backAction(url);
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
  private readonly goBack = inject(GoBack);
  private readonly dialogs = inject(OpenDialogs);

  protected readonly frame = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => frameFor(event.urlAfterRedirects)),
    ),
    { initialValue: null },
  );

  constructor() {
    inject(BackgroundPage);
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const handle = CapacitorApp.addListener('backButton', () => {
      const action = resolveBack(this.router.url, this.dialogs);
      if (action === 'dialog') {
        return;
      }
      if (action === 'back') {
        this.goBack.go();
      } else if (action === 'home-edit') {
        void this.router.navigate(['/'], {
          queryParams: { edit: '1', add: '1' },
          replaceUrl: true,
        });
      } else if (action === 'home') {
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
