import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dialog } from './dialog';
import { OpenDialogs } from './open-dialogs';

@Component({
  imports: [Dialog],
  template: `
    <dn-dialog [open]="open()" title="¿Borrar?" (closed)="onClosed()">
      <p class="body">Cuerpo</p>
      <button dialogActions class="action">Aceptar</button>
    </dn-dialog>
  `,
})
class Host {
  readonly open = signal(false);
  closedCount = 0;

  onClosed(): void {
    this.closedCount++;
    this.open.set(false);
  }
}

describe('Dialog', () => {
  const proto = HTMLDialogElement.prototype;
  const original = { showModal: proto.showModal, close: proto.close };

  beforeEach(() => {
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    proto.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    };
  });

  afterEach(() => {
    proto.showModal = original.showModal;
    proto.close = original.close;
  });

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const dialog = root.querySelector('dialog')!;
    return { fixture, root, dialog, openDialogs: TestBed.inject(OpenDialogs) };
  }

  it('is closed by default', () => {
    const { dialog, openDialogs } = setup();
    expect(dialog.open).toBe(false);
    expect(openDialogs.hasOpen()).toBe(false);
  });

  it('links the title with aria-labelledby', () => {
    const { root, dialog } = setup();
    const title = root.querySelector('h2')!;
    expect(title.textContent).toBe('¿Borrar?');
    expect(dialog.getAttribute('aria-labelledby')).toBe(title.id);
  });

  it('projects body and actions', () => {
    const { root } = setup();
    expect(root.querySelector('.dialog__body .body')).not.toBeNull();
    expect(root.querySelector('.dialog__actions .action')).not.toBeNull();
  });

  it('opens and closes following the open input and registers in the stack', () => {
    const { fixture, dialog, openDialogs } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(openDialogs.hasOpen()).toBe(true);

    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(openDialogs.hasOpen()).toBe(false);
    expect(fixture.componentInstance.closedCount).toBe(0);
  });

  it('closes and emits on cancel (Esc)', () => {
    const { fixture, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const event = new Event('cancel', { cancelable: true });
    dialog.dispatchEvent(event);
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(dialog.open).toBe(false);
  });

  it('closes and emits when clicking outside the panel', () => {
    const { fixture, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(dialog.open).toBe(false);
  });

  it('does not close when clicking inside the panel', () => {
    const { fixture, root, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    root.querySelector<HTMLElement>('.body')!.click();
    expect(fixture.componentInstance.closedCount).toBe(0);
    expect(dialog.open).toBe(true);
  });

  it('closes and emits with the close button', () => {
    const { fixture, root, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const button = root.querySelector<HTMLButtonElement>('.dialog__header button')!;
    expect(button.getAttribute('aria-label')).toBe('Cerrar');
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(dialog.open).toBe(false);
  });

  it('is closed from the stack with closeTop', () => {
    const { fixture, dialog, openDialogs } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(openDialogs.closeTop()).toBe(true);
    fixture.detectChanges();
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(dialog.open).toBe(false);
    expect(openDialogs.hasOpen()).toBe(false);
  });

  it('leaves the stack when destroyed while open', () => {
    const { fixture, openDialogs } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    fixture.destroy();
    expect(openDialogs.hasOpen()).toBe(false);
  });
});
