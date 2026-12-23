import { Injectable, computed, signal } from '@angular/core';

export interface OpenDialog {
  close(): void;
  leave?(): Promise<void>;
}

export function isDialogUrl(url: string): boolean {
  const path = url.split(/[?#]/)[0];
  if (/^\/expenses\/(new|[^/]+(\/edit)?)$/.test(path)) {
    return true;
  }
  return /^\/categories\/(new|[^/]+(\/edit)?)$/.test(path) && path !== '/categories/archived';
}

export function cameFromHomeDialog(url: string): boolean {
  const query = url.split('#')[0].split('?')[1] ?? '';
  return new URLSearchParams(query).get('from') === 'home';
}

const HANDOFF_WINDOW_MS = 2000;

interface HeldGhost {
  element: HTMLDialogElement;
  until: number;
}

@Injectable({ providedIn: 'root' })
export class OpenDialogs {
  private readonly stack = signal<readonly OpenDialog[]>([]);
  private handoffUntil = 0;
  private ghost: HeldGhost | null = null;
  private dimGhost: HTMLDialogElement | null = null;

  holdDimGhost(element: HTMLDialogElement): void {
    this.dimGhost = element;
  }

  hasPendingGhost(): boolean {
    return this.dimGhost !== null || (this.ghost !== null && Date.now() < this.ghost.until);
  }

  releaseDimGhost(): HTMLDialogElement | null {
    const released = this.dimGhost;
    released?.classList.remove('dialog--ghost-dim');
    this.dimGhost = null;
    return released;
  }

  count(): number {
    return this.stack().length;
  }

  markHandoff(): void {
    this.handoffUntil = Date.now() + HANDOFF_WINDOW_MS;
  }

  consumeHandoff(): boolean {
    const active = Date.now() < this.handoffUntil;
    this.handoffUntil = 0;
    return active;
  }

  holdGhost(element: HTMLDialogElement): void {
    this.ghost?.element.remove();
    this.ghost = { element, until: Date.now() + HANDOFF_WINDOW_MS };
  }

  takeGhost(): HTMLDialogElement | null {
    const held = this.ghost;
    this.ghost = null;
    return held !== null && Date.now() < held.until ? held.element : null;
  }

  async leaveTop(): Promise<void> {
    await this.stack().at(-1)?.leave?.();
  }

  readonly hasOpen = computed(() => this.stack().length > 0);

  register(dialog: OpenDialog): void {
    this.stack.update((current) => [...current.filter((item) => item !== dialog), dialog]);
  }

  unregister(dialog: OpenDialog): void {
    this.stack.update((current) => current.filter((item) => item !== dialog));
  }

  closeTop(): boolean {
    const top = this.stack().at(-1);
    if (!top) {
      return false;
    }
    top.close();
    return true;
  }
}
