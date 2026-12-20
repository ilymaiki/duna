import { Injectable, computed, signal } from '@angular/core';

export interface OpenDialog {
  close(): void;
}

@Injectable({ providedIn: 'root' })
export class OpenDialogs {
  private readonly stack = signal<readonly OpenDialog[]>([]);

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
