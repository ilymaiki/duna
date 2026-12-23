import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { DataStore } from '../../data/data-store';
import { Icon } from '../icon/icon';
import { opensKeyboard } from '../keyboard/opens-keyboard';
import { BackgroundPage } from '../modal-layout/background-page';
import { activeTab } from './active-tab';

@Component({
  imports: [RouterLink, Icon],
  selector: 'dn-tab-bar',
  styleUrl: './tab-bar.scss',
  templateUrl: './tab-bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabBar {
  protected readonly store = inject(DataStore);
  private readonly router = inject(Router);
  private readonly background = inject(BackgroundPage);
  private readonly current = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly typing = signal(false);

  constructor() {
    const show = (event: FocusEvent): void => this.typing.set(opensKeyboard(event.target));
    const hide = (): void => this.typing.set(false);
    document.addEventListener('focusin', show);
    document.addEventListener('focusout', hide);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('focusin', show);
      document.removeEventListener('focusout', hide);
    });
  }

  protected readonly active = computed(() => activeTab(this.current(), this.background.url()));
}
