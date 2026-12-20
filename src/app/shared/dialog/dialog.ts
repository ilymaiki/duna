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
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { OpenDialog, OpenDialogs } from './open-dialogs';

let nextId = 0;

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
  private readonly handle: OpenDialog = { close: () => this.close() };

  readonly open = input(false);
  readonly title = input.required<string>();
  readonly closed = output<void>();

  protected readonly titleId = `dn-dialog-title-${nextId++}`;

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open()) {
        if (!element.open) {
          element.showModal();
        }
        this.openDialogs.register(this.handle);
      } else {
        if (element.open) {
          element.close();
        }
        this.openDialogs.unregister(this.handle);
      }
    });

    inject(DestroyRef).onDestroy(() => this.openDialogs.unregister(this.handle));
  }

  protected close(): void {
    const element = this.dialog().nativeElement;
    if (element.open) {
      element.close();
    }
    this.openDialogs.unregister(this.handle);
    this.closed.emit();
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
