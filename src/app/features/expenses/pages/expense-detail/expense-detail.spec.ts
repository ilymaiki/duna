import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import type { AppData } from '../../../../data/models';
import { createDefaultData } from '../../../../data/storage/default-data';
import { GoBack } from '../../../../shared/go-back/go-back';
import { ExpenseDetail } from './expense-detail';

interface RenderOptions {
  id?: string;
  status?: string;
  archived?: boolean;
  description?: string;
  deleteResult?: boolean | 'reject';
}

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

function render(options: RenderOptions = {}) {
  const initial = createDefaultData();
  initial.categories.find((c) => c.id === 'housing')!.archived = options.archived ?? false;
  initial.expenses = [
    {
      id: 'e1',
      categoryId: 'housing',
      title: 'Alquiler',
      date: '2026-12-14',
      amountCents: 40050,
      description: options.description,
    },
  ];
  const store = {
    status: signal(options.status ?? 'ready'),
    data: signal<AppData | null>(options.status === 'loading' ? null : initial),
    deleteExpense: vi.fn(async () => {
      if (options.deleteResult === 'reject') {
        throw new Error('fail');
      }
      return options.deleteResult ?? true;
    }),
  };
  const goBack = { go: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: store },
      { provide: GoBack, useValue: goBack },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: convertToParamMap({ id: options.id ?? 'e1' }) } },
      },
    ],
  });
  const fixture = TestBed.createComponent(ExpenseDetail);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, goBack, store, fixture };
}

describe('ExpenseDetail', () => {
  it('shows amount, title, category and long date', () => {
    const { el } = render();
    expect(el.querySelector('dn-expense-amount')?.textContent).toContain('400,50');
    expect(el.querySelector('h1')?.textContent).toContain('Alquiler');
    expect(el.querySelector('.c-card .l-flex--wrap')?.textContent).toContain('Piso');
    expect(el.querySelector('time')?.textContent).toContain('lunes, 14 de diciembre de 2026');
    expect(el.querySelector('.c-card .l-flex--wrap dn-icon')).not.toBeNull();
    expect(el.textContent).not.toContain('Archivada');
  });

  it('shows the description only when there is one', () => {
    expect(render().el.querySelector('.c-card .g--white-space-pre-line')).toBeNull();
  });

  it('shows the description', () => {
    const { el } = render({ description: 'Pago de diciembre' });
    expect(el.querySelector('.c-card .g--white-space-pre-line')?.textContent).toContain(
      'Pago de diciembre',
    );
  });

  it('marks an archived category', () => {
    expect(render({ archived: true }).el.textContent).toContain('Archivada');
  });

  it('links to edit and offers delete', () => {
    const { el } = render();
    const edit = el.querySelector<HTMLAnchorElement>('a[href="/expenses/e1/edit"]');
    expect(edit?.textContent).toContain('Editar');
    const remove = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Borrar',
    );
    expect(remove?.querySelector('dn-icon')).not.toBeNull();
  });

  function button(el: HTMLElement, label: string): HTMLButtonElement {
    return Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === label,
    ) as HTMLButtonElement;
  }

  function dialogs(el: HTMLElement): HTMLDialogElement[] {
    return Array.from(el.querySelectorAll('dialog'));
  }

  it('asks for confirmation before deleting', () => {
    const { el, store } = render();
    expect(dialogs(el)[1].hasAttribute('open')).toBe(false);
    button(el, 'Borrar').click();
    TestBed.tick();
    const confirm = dialogs(el)[1];
    expect(confirm.hasAttribute('open')).toBe(true);
    expect(confirm.textContent).toContain('¿Borrar Alquiler?');
    expect(confirm.textContent).toContain('Esta acción no se puede deshacer.');
    expect(store.deleteExpense).not.toHaveBeenCalled();
    expect(dialogs(el)[0].hasAttribute('open')).toBe(true);
  });

  it('does not delete when cancelling', async () => {
    const { el, store, goBack } = render();
    button(el, 'Borrar').click();
    TestBed.tick();
    button(dialogs(el)[1], 'Cancelar').click();
    TestBed.tick();
    expect(store.deleteExpense).not.toHaveBeenCalled();
    expect(goBack.go).not.toHaveBeenCalled();
    expect(dialogs(el)[1].hasAttribute('open')).toBe(false);
    expect(dialogs(el)[0].hasAttribute('open')).toBe(true);
  });

  it('deletes after confirming and goes back', async () => {
    const { el, store, goBack, fixture } = render();
    button(el, 'Borrar').click();
    TestBed.tick();
    button(dialogs(el)[1], 'Borrar').click();
    await fixture.whenStable();
    expect(store.deleteExpense).toHaveBeenCalledWith('e1');
    expect(goBack.go).toHaveBeenCalledTimes(1);
  });

  it.each([false, 'reject'] as const)(
    'stays and shows an error when delete fails (%s)',
    async (deleteResult) => {
      const { el, goBack, fixture } = render({ deleteResult });
      button(el, 'Borrar').click();
      TestBed.tick();
      button(dialogs(el)[1], 'Borrar').click();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(goBack.go).not.toHaveBeenCalled();
      expect(el.textContent).toContain('No se ha podido borrar');
      expect(el.querySelector('h1')?.textContent).toContain('Alquiler');
    },
  );

  it('goes back when the modal closes', () => {
    const { el, goBack } = render();
    el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar"]')!.click();
    expect(goBack.go).toHaveBeenCalled();
  });

  it('renders the not found page for an unknown id', () => {
    const { el } = render({ id: 'nope' });
    expect(el.querySelector('dn-expense-amount')).toBeNull();
    expect(el.querySelector('dn-not-found-message')).not.toBeNull();
  });

  it('shows the read error', () => {
    const { el } = render({ status: 'error' });
    expect(el.textContent).toContain('No se han podido leer los datos');
    expect(el.querySelector('button[aria-label="Cerrar"]')).not.toBeNull();
  });

  it('shows no content while loading', () => {
    const { el } = render({ status: 'loading' });
    expect(el.querySelector('h1')).toBeNull();
    expect(el.querySelector('.c-message--error')).toBeNull();
  });
});
