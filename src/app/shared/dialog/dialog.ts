import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import {
  cloneAsGhost,
  fadeGhost,
  fadeGhostPanel,
  markMorph,
  morphInto,
  showGhost,
} from './dialog-ghost';
import { isDialogUrl, OpenDialog, OpenDialogs } from './open-dialogs';

const HANDOFF_CLASS = 'dialog--handoff';
const HANDOFF_CLASS_MS = 500;
const HANDOFF_FALLBACK_MS = 2000;
const EXIT_WAIT_MAX_MS = 1000;

let nextId = 0;

// How long the keyboard takes to close and the screen to grow back before the dialog is centered again.
const UNPIN_DELAY_MS = 400;

const TEXT_INPUT_TYPES = ['text', 'search', 'number', 'email', 'tel', 'url', 'password'];

function opensKeyboard(target: EventTarget | null): boolean {
  if (target instanceof HTMLTextAreaElement) {
    return true;
  }
  return target instanceof HTMLInputElement && TEXT_INPUT_TYPES.includes(target.type);
}

// A form opened from the add dialog on home goes back to that dialog.
function opensHomeDialog(url: string): boolean {
  const query = url.split('#')[0].split('?')[1] ?? '';
  return new URLSearchParams(query).get('from') === 'home';
}

@Component({
  imports: [Button, Icon],
  selector: 'dn-dialog',
  styleUrl: './dialog.scss',
  templateUrl: './dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class Dialog {
  private readonly openDialogs = inject(OpenDialogs);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly router = inject(Router);
  private readonly handle: OpenDialog = {
    close: () => this.close(),
    leave: () => this.leave(),
  };
  private leaving = false;
  private unpinTimer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;

  readonly open = input(false);
  readonly title = input.required<string>();
  readonly tall = input(false);
  readonly anchorTop = input(false);
  readonly closed = output<void>();

  protected readonly titleId = `dn-dialog-title-${nextId++}`;

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open()) {
        if (!element.open) {
          const handoff = this.openDialogs.consumeHandoff();
          if (handoff) {
            element.classList.add(HANDOFF_CLASS);
            if (this.openDialogs.hasPendingGhost()) {
              markMorph(element);
            }
          }
          element.showModal();
          if (handoff) {
            const dimGhost = this.openDialogs.releaseDimGhost();
            setTimeout(() => element.classList.remove(HANDOFF_CLASS), HANDOFF_CLASS_MS);
            const previous = dimGhost ?? this.openDialogs.takeGhost();
            if (previous) {
              morphInto(element, previous);
            }
          }
        }
        this.openDialogs.register(this.handle);
      } else {
        if (element.open) {
          element.close();
        }
        this.openDialogs.unregister(this.handle);
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      clearTimeout(this.unpinTimer);
      this.openDialogs.unregister(this.handle);
    });
  }

  // Android shrinks the screen when the keyboard opens and a centered dialog would re-center in what is left, so it
  // would jump up. While a text field has the focus, the dialog keeps the spot where it was centered.
  protected pinPosition(event: FocusEvent): void {
    clearTimeout(this.unpinTimer);
    const element = this.dialog().nativeElement;
    if (!opensKeyboard(event.target) || element.style.marginBlockStart !== '') {
      return;
    }
    const top = element.getBoundingClientRect().top;
    element.style.marginBlockStart = `${top}px`;
    element.style.marginBlockEnd = 'auto';
    element.style.maxBlockSize = `calc(100% - ${top}px - env(safe-area-inset-bottom) - var(--dialog-margin))`;
  }

  protected releasePosition(): void {
    clearTimeout(this.unpinTimer);
    this.unpinTimer = setTimeout(() => {
      const style = this.dialog().nativeElement.style;
      style.removeProperty('margin-block-start');
      style.removeProperty('margin-block-end');
      style.removeProperty('max-block-size');
    }, UNPIN_DELAY_MS);
  }

  close(): void {
    const element = this.dialog().nativeElement;
    if (element.open && this.isRoutedHandoff()) {
      this.captureGhost(element);
      this.openDialogs.unregister(this.handle);
      this.closed.emit();
      return;
    }
    if (element.open) {
      element.close();
    }
    this.openDialogs.unregister(this.handle);
    void this.emitClosedAfterExit(element);
  }

  private async leave(): Promise<void> {
    const element = this.dialog().nativeElement;
    if (!element.open) {
      return;
    }
    this.captureGhost(element);
    this.openDialogs.unregister(this.handle);
  }

  private captureGhost(element: HTMLDialogElement): void {
    this.startHandoff(element);
    const ghost = cloneAsGhost(element);
    if (this.goesToHome()) {
      // Home needs a moment to render: fade the form out right now, over a dark backdrop.
      ghost.classList.add('dialog--ghost-dim');
      // The copy takes over the dark backdrop; two at once would add up.
      element.classList.add('dialog--backdrop-off');
      this.openDialogs.holdDimGhost(ghost);
      if (showGhost(ghost)) {
        // The panel leaves right now; home only has to take over the dark backdrop.
        fadeGhostPanel(ghost);
      }
      // If home never opens its dialog, do not leave the copy on screen.
      setTimeout(() => {
        if (this.openDialogs.releaseDimGhost() === ghost) {
          fadeGhost(ghost);
        }
      }, HANDOFF_FALLBACK_MS);
    } else {
      this.openDialogs.holdGhost(ghost);
    }
  }

  private startHandoff(element: HTMLDialogElement): void {
    element.classList.add(HANDOFF_CLASS);
    this.openDialogs.markHandoff();
  }

  private goesToHome(): boolean {
    const current = this.router.url;
    return typeof current === 'string' && isDialogUrl(current) && opensHomeDialog(current);
  }

  // Closing a routed dialog that was opened from another routed dialog goes back to that one.
  private isRoutedHandoff(): boolean {
    const current = this.router.url;
    if (this.openDialogs.count() === 1 && this.goesToHome()) {
      return true;
    }
    const previous = this.router.lastSuccessfulNavigation?.()?.previousNavigation?.finalUrl;
    return (
      this.openDialogs.count() === 1 &&
      typeof current === 'string' &&
      isDialogUrl(current) &&
      previous !== undefined &&
      isDialogUrl(previous.toString())
    );
  }

  private runningAnimations(element: HTMLDialogElement): Promise<unknown>[] {
    return typeof element.getAnimations === 'function'
      ? element
          .getAnimations({ subtree: true })
          .map((animation) => animation.finished.catch(() => undefined))
      : [];
  }

  // The parent usually removes the dialog (or navigates away) on `closed`: wait for the exit animation.
  private async emitClosedAfterExit(element: HTMLDialogElement): Promise<void> {
    if (this.leaving) {
      return;
    }
    this.leaving = true;
    const running = this.runningAnimations(element);
    if (running.length > 0) {
      // An animation that never reports it has finished (a throttled WebView) must not block the close.
      await Promise.race([
        Promise.all(running),
        new Promise((resolve) => setTimeout(resolve, EXIT_WAIT_MAX_MS)),
      ]);
    }
    this.leaving = false;
    if (!this.destroyed) {
      this.closed.emit();
    }
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.close();
    }
  }
}
