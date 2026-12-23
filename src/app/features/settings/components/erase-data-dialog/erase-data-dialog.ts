import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { Button } from '../../../../shared/button/button';
import { Dialog } from '../../../../shared/dialog/dialog';
import { Field } from '../../../../shared/field/field';

export const ERASE_WORD = 'BORRAR';

export type EraseScope = 'expenses' | 'all';

export function isEraseConfirmed(text: string): boolean {
  return text.trim().toUpperCase() === ERASE_WORD;
}

interface EraseOption {
  readonly scope: EraseScope;
  readonly name: string;
  readonly description: string;
}

const ERASE_OPTIONS: readonly EraseOption[] = [
  {
    scope: 'expenses',
    name: 'Borrar gastos',
    description: 'Quita todos los gastos. Se quedan tus categorías, límites y ajustes.',
  },
  {
    scope: 'all',
    name: 'Borrar todo',
    description: 'Quita gastos, categorías, límites y ajustes. DUNA queda como nueva.',
  },
];

@Component({
  selector: 'dn-erase-data-dialog',
  imports: [Button, Dialog, Field],
  styleUrl: './erase-data-dialog.scss',
  templateUrl: './erase-data-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EraseDataDialog {
  private readonly store = inject(DataStore);
  private readonly router = inject(Router);

  readonly closed = output<void>();
  readonly expensesErased = output<void>();

  protected readonly eraseWord = ERASE_WORD;
  protected readonly eraseOptions = ERASE_OPTIONS;
  protected readonly eraseScope = signal<EraseScope | null>(null);
  protected readonly eraseText = signal('');
  protected readonly erasing = signal(false);
  protected readonly eraseFailed = signal(false);
  protected readonly eraseChosen = computed(
    () => ERASE_OPTIONS.find((option) => option.scope === this.eraseScope()) ?? null,
  );
  protected readonly canErase = computed(
    () => isEraseConfirmed(this.eraseText()) && !this.erasing(),
  );

  protected chooseErase(scope: EraseScope): void {
    this.eraseText.set('');
    this.eraseFailed.set(false);
    this.eraseScope.set(scope);
  }

  protected backErase(): void {
    if (!this.erasing()) {
      this.eraseScope.set(null);
    }
  }

  protected closeErase(): void {
    if (!this.erasing()) {
      this.closed.emit();
    }
  }

  protected onEraseInput(event: Event): void {
    this.eraseText.set((event.target as HTMLInputElement).value);
  }

  protected async confirmErase(event: Event): Promise<void> {
    event.preventDefault();
    const scope = this.eraseScope();
    if (scope === null || !this.canErase()) {
      return;
    }
    this.erasing.set(true);
    this.eraseFailed.set(false);
    try {
      const done =
        scope === 'all' ? await this.store.resetAll() : await this.store.deleteAllExpenses();
      if (!done) {
        this.eraseFailed.set(true);
        return;
      }
      if (scope === 'all') {
        this.closed.emit();
        await this.router.navigateByUrl('/welcome', { replaceUrl: true });
      } else {
        this.expensesErased.emit();
        this.closed.emit();
      }
    } catch {
      this.eraseFailed.set(true);
    } finally {
      this.erasing.set(false);
    }
  }
}
