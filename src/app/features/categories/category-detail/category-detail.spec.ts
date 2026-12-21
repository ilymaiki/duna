import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { DataStore } from '../../../data/data-store';
import { createDefaultData } from '../../../data/storage/default-data';
import type { AppData } from '../../../data/models';
import { monthKey } from '../../../data/values/month';
import { GoBack } from '../../../shared/go-back/go-back';
import { CategoryDetail } from './category-detail';

interface RenderOptions {
  id?: string;
  status?: string;
  archived?: boolean;
  withExpenses?: boolean;
  extraExpenses?: number;
  pastExpense?: boolean;
  otherCategoryExpense?: boolean;
  shortcut?: boolean;
  custom?: boolean;
  result?: boolean | Error;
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
  const month = monthKey(new Date());
  const initial = createDefaultData();
  const id = options.id ?? (options.custom ? 'gym' : 'housing');
  if (options.custom) {
    initial.categories.push({
      id: 'gym',
      name: 'Gimnasio',
      description: '',
      predefined: false,
      archived: options.archived ?? false,
      icon: 'other',
      color: 6,
    });
  }
  const housing = initial.categories.find((c) => c.id === 'housing')!;
  housing.archived = options.custom ? false : (options.archived ?? false);
  housing.description = 'Alquiler y facturas';
  initial.limits = [{ categoryId: 'housing', month, amountCents: 50000 }];
  if (options.withExpenses) {
    initial.expenses = [
      { id: 'e1', categoryId: id, title: 'Alquiler', date: `${month}-02`, amountCents: 40000 },
      { id: 'e2', categoryId: id, title: 'Luz', date: `${month}-09`, amountCents: 3050 },
      { id: 'e3', categoryId: 'leisure', title: 'Cine', date: `${month}-09`, amountCents: 900 },
    ];
  }
  for (let index = 0; index < (options.extraExpenses ?? 0); index++) {
    initial.expenses.push({
      id: `x${index}`,
      categoryId: id,
      title: `Extra ${index}`,
      date: `${month}-01`,
      amountCents: 100,
    });
  }
  if (options.pastExpense) {
    initial.expenses.push({
      id: 'p1',
      categoryId: id,
      title: 'Antiguo',
      date: '2020-01-15',
      amountCents: 100,
    });
  }
  if (options.otherCategoryExpense) {
    initial.expenses.push({
      id: 'o1',
      categoryId: 'leisure',
      title: 'Cine',
      date: `${month}-03`,
      amountCents: 100,
    });
  }
  initial.shortcuts = options.shortcut ? [id] : [];
  const outcome = () =>
    options.result instanceof Error
      ? Promise.reject(options.result)
      : Promise.resolve(options.result ?? true);
  const store = {
    status: signal(options.status ?? 'ready'),
    data: signal<AppData | null>(options.status === 'loading' ? null : initial),
    archiveCategory: vi.fn(outcome),
    unarchiveCategory: vi.fn(outcome),
    deleteCategory: vi.fn(outcome),
    addShortcut: vi.fn(outcome),
    removeShortcut: vi.fn(outcome),
  };
  const goBack = { go: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: store },
      { provide: GoBack, useValue: goBack },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: convertToParamMap({ id }) } },
      },
    ],
  });
  const router = TestBed.inject(Router);
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(CategoryDetail);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, goBack, store, fixture, navigate };
}

function openDialog(el: HTMLElement): HTMLDialogElement | null {
  return el.querySelectorAll<HTMLDialogElement>('dialog[open]')[1] ?? null;
}

function action(el: HTMLElement, text: string): HTMLButtonElement | undefined {
  return button(el, text, el.querySelector<HTMLElement>('.category-detail__actions')!) || undefined;
}

function button(el: HTMLElement, text: string, scope: ParentNode = el): HTMLButtonElement {
  return Array.from(scope.querySelectorAll('button')).find(
    (b) => b.textContent?.trim() === text,
  ) as HTMLButtonElement;
}

describe('CategoryDetail', () => {
  it('shows name, description and the month summary', () => {
    const { el } = render();
    expect(el.querySelector('h1')?.textContent).toContain('Piso');
    expect(el.textContent).toContain('Alquiler y facturas');
    expect(el.querySelector('dn-category-card')).not.toBeNull();
    expect(el.textContent).not.toContain('Archivada');
  });

  it('marks an archived category', () => {
    const { el } = render({ archived: true });
    expect(el.textContent).toContain('Archivada');
  });

  it('shows the empty message without expenses', () => {
    const { el } = render();
    expect(el.textContent).toContain('Aún no hay gastos este mes');
    expect(el.querySelector('li')).toBeNull();
  });

  it('lists only its expenses, newest first', () => {
    const { el } = render({ withExpenses: true });
    const items = Array.from(el.querySelectorAll('li'));
    expect(items.length).toBe(3);
    expect(items[0].textContent).toContain('Luz');
    expect(items[1].textContent).toContain('Alquiler');
    expect(el.textContent).not.toContain('Cine');
    expect(el.textContent).not.toContain('Aún no hay gastos');
  });

  it('renders each expense as a row linking to its detail, without the category name', () => {
    const { el } = render({ withExpenses: true });
    const rows = Array.from(el.querySelectorAll('dn-expense-row'));
    expect(rows.length).toBe(2);
    const link = rows[0].querySelector<HTMLAnchorElement>('a')!;
    expect(link.getAttribute('href')).toBe('/expenses/e2');
    expect(rows[0].textContent).toContain('Luz');
    expect(rows[0].textContent).toContain('30,50');
    expect(rows[0].textContent).not.toContain('Piso');
    expect(rows[0].querySelector('.expense-row__subtitle')?.textContent?.trim()).toBeTruthy();
  });

  it('shows no history link without any expense', () => {
    const { el } = render();
    expect(el.querySelector('a[href^="/history"]')).toBeNull();
  });

  it('shows the history link with few expenses this month', () => {
    const { el } = render({ withExpenses: true });
    const items = Array.from(el.querySelectorAll('li'));
    expect(items.length).toBe(3);
    const link = el.querySelector<HTMLAnchorElement>('a[href^="/history"]')!;
    expect(link.getAttribute('href')).toBe('/history?category=housing');
    expect(link.textContent).toContain('Ver historial');
    expect(items[2].contains(link)).toBe(true);
  });

  it('shows the history link when the only expenses are from other months', () => {
    const { el } = render({ pastExpense: true });
    expect(el.textContent).toContain('Aún no hay gastos este mes');
    expect(el.querySelectorAll('dn-expense-row').length).toBe(0);
    const link = el.querySelector<HTMLAnchorElement>('a[href^="/history"]')!;
    expect(link.getAttribute('href')).toBe('/history?category=housing');
  });

  it('does not count expenses of other categories for the history link', () => {
    const { el } = render({ otherCategoryExpense: true });
    expect(el.querySelector('a[href^="/history"]')).toBeNull();
  });

  it('shows the three newest expenses and the history link with more', () => {
    const { el } = render({ withExpenses: true, extraExpenses: 3 });
    const items = Array.from(el.querySelectorAll('li'));
    expect(items.length).toBe(4);
    expect(items[0].textContent).toContain('Luz');
    expect(items[2].textContent).toContain('Extra');
    const link = el.querySelector<HTMLAnchorElement>('a[href^="/history"]')!;
    expect(link.textContent).toContain('Ver historial');
    expect(items[3].contains(link)).toBe(true);
  });

  it('links to edit and goes back when the modal closes', () => {
    const { el, goBack } = render();
    const edit = el.querySelector<HTMLAnchorElement>('a[href="/categories/housing/edit"]');
    expect(edit?.textContent).toContain('Editar');
    const back = el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar"]')!;
    back.click();
    expect(goBack.go).toHaveBeenCalled();
  });

  it('links to add an expense with its category when active', () => {
    const { el } = render();
    const add = el.querySelector<HTMLAnchorElement>('a[aria-label="Añadir gasto"]');
    expect(add?.getAttribute('href')).toBe('/expenses/new?category=housing');
  });

  it('does not offer adding an expense for an archived category', () => {
    const { el } = render({ archived: true });
    expect(el.querySelector('a[aria-label="Añadir gasto"]')).toBeNull();
  });

  it('pins a category that is not pinned', async () => {
    const { el, store, fixture } = render();
    button(el, 'Fijar').click();
    await fixture.whenStable();
    expect(store.addShortcut).toHaveBeenCalledWith('housing');
  });

  it('unpins a pinned category', async () => {
    const { el, store, fixture } = render({ shortcut: true });
    button(el, 'Quitar de fijadas').click();
    await fixture.whenStable();
    expect(store.removeShortcut).toHaveBeenCalledWith('housing');
  });

  it('does not offer pinning for an archived category', () => {
    const { el } = render({ archived: true });
    expect(button(el, 'Fijar')).toBeUndefined();
  });

  it('archives directly without a shortcut', async () => {
    const { el, store, fixture } = render();
    button(el, 'Archivar').click();
    await fixture.whenStable();
    expect(store.archiveCategory).toHaveBeenCalledWith('housing');
    expect(openDialog(el)).toBeNull();
  });

  it('asks for confirmation when it has a shortcut', async () => {
    const { el, store, fixture } = render({ shortcut: true });
    button(el, 'Archivar').click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.archiveCategory).not.toHaveBeenCalled();
    const dialog = openDialog(el)!;
    expect(dialog.textContent).toContain('¿Archivar Piso?');
    expect(dialog.textContent).toContain('Saldrá de tus fijadas.');
  });

  it('archives after confirming', async () => {
    const { el, store, fixture } = render({ shortcut: true });
    button(el, 'Archivar').click();
    fixture.detectChanges();
    button(el, 'Archivar', el.querySelectorAll('dialog')[1]).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.archiveCategory).toHaveBeenCalledWith('housing');
    expect(openDialog(el)).toBeNull();
  });

  it('does not archive when cancelling', async () => {
    const { el, store, fixture } = render({ shortcut: true });
    button(el, 'Archivar').click();
    fixture.detectChanges();
    button(el, 'Cancelar', el.querySelectorAll('dialog')[1]).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.archiveCategory).not.toHaveBeenCalled();
    expect(openDialog(el)).toBeNull();
  });

  it('unarchives without confirmation', async () => {
    const { el, store, fixture } = render({ archived: true });
    expect(button(el, 'Archivar')?.closest('dialog')).not.toBeNull();
    expect(el.querySelector('a[href="/categories/housing/edit"]')).not.toBeNull();
    button(el, 'Desarchivar').click();
    await fixture.whenStable();
    expect(store.unarchiveCategory).toHaveBeenCalledWith('housing');
    expect(openDialog(el)).toBeNull();
  });

  it('shows an error when archiving fails', async () => {
    const { el, fixture } = render({ result: false });
    button(el, 'Archivar').click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.category-detail__error')?.textContent).toContain(
      'No se ha podido guardar',
    );
  });

  it('shows an error when unarchiving throws', async () => {
    const { el, fixture } = render({ archived: true, result: new Error('x') });
    button(el, 'Desarchivar').click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.category-detail__error')?.textContent).toContain(
      'No se ha podido guardar',
    );
  });

  it('hides the delete button for a predefined category', () => {
    const { el } = render();
    expect(action(el, 'Borrar')).toBeUndefined();
  });

  it('hides the delete button when the category has expenses', () => {
    const { el } = render({ custom: true, withExpenses: true });
    expect(action(el, 'Borrar')).toBeUndefined();
  });

  it('shows the delete button with its icon for a custom category without expenses', () => {
    const { el } = render({ custom: true });
    const remove = action(el, 'Borrar');
    expect(remove).toBeDefined();
    expect(remove!.querySelector('dn-icon')).not.toBeNull();
  });

  it('asks for confirmation before deleting', async () => {
    const { el, store, fixture } = render({ custom: true });
    action(el, 'Borrar')!.click();
    fixture.detectChanges();
    expect(store.deleteCategory).not.toHaveBeenCalled();
    const dialog = openDialog(el)!;
    expect(dialog.textContent).toContain('¿Borrar Gimnasio?');
    expect(dialog.textContent).toContain('Esta acción no se puede deshacer.');
    expect(button(el, 'Borrar', dialog).classList).toContain('button--danger');
    expect(button(el, 'Cancelar', dialog)).toBeDefined();
  });

  it('deletes after confirming and goes to the category list replacing history', async () => {
    const { el, store, fixture, navigate } = render({ custom: true });
    action(el, 'Borrar')!.click();
    fixture.detectChanges();
    button(el, 'Borrar', openDialog(el)!).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.deleteCategory).toHaveBeenCalledWith('gym');
    expect(navigate).toHaveBeenCalledWith(['/categories'], { replaceUrl: true });
    expect(openDialog(el)).toBeNull();
  });

  it('does not delete when cancelling', async () => {
    const { el, store, fixture, navigate } = render({ custom: true });
    action(el, 'Borrar')!.click();
    fixture.detectChanges();
    button(el, 'Cancelar', openDialog(el)!).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.deleteCategory).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(openDialog(el)).toBeNull();
  });

  it('shows an error when deleting fails and stays on the detail', async () => {
    const { el, fixture, navigate } = render({ custom: true, result: false });
    action(el, 'Borrar')!.click();
    fixture.detectChanges();
    button(el, 'Borrar', openDialog(el)!).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.category-detail__error')?.textContent).toContain(
      'No se ha podido borrar',
    );
    expect(navigate).not.toHaveBeenCalled();
  });

  it('shows an error when deleting throws', async () => {
    const { el, fixture, navigate } = render({ custom: true, result: new Error('x') });
    action(el, 'Borrar')!.click();
    fixture.detectChanges();
    button(el, 'Borrar', openDialog(el)!).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.category-detail__error')?.textContent).toContain(
      'No se ha podido borrar',
    );
    expect(navigate).not.toHaveBeenCalled();
  });

  it('renders the not found page for an unknown id', () => {
    const { el } = render({ id: 'nope' });
    expect(el.querySelector('.category-detail')).toBeNull();
    expect(el.querySelector('dn-category-card')).toBeNull();
  });

  it('shows the read error', () => {
    const { el } = render({ status: 'error' });
    expect(el.textContent).toContain('No se han podido leer los datos');
    expect(el.querySelector('button[aria-label="Cerrar"]')).not.toBeNull();
  });

  it('shows no content while loading', () => {
    const { el } = render({ status: 'loading' });
    expect(el.querySelector('h1')).toBeNull();
    expect(el.querySelector('.category-detail__error')).toBeNull();
  });
});

describe('CategoryDetail actions layout', () => {
  const proto2 = HTMLDialogElement.prototype;
  const saved = { showModal: proto2.showModal, close: proto2.close };

  beforeEach(() => {
    proto2.showModal = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    proto2.close = function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    };
  });

  afterEach(() => {
    proto2.showModal = saved.showModal;
    proto2.close = saved.close;
  });

  it('makes edit wide on a predefined category', () => {
    const { el } = render();
    const edit = el.querySelector('a.category-detail__action')!;
    expect(edit.classList.contains('category-detail__action--wide')).toBe(true);
  });

  it('keeps edit narrow on a custom category', () => {
    const { el } = render({ custom: true });
    const edit = el.querySelector('a.category-detail__action')!;
    expect(edit.classList.contains('category-detail__action--wide')).toBe(false);
  });

  it('makes delete wide on an archived custom category', () => {
    const { el } = render({ custom: true, archived: true });
    const buttons = Array.from(el.querySelectorAll<HTMLElement>('.category-detail__action'));
    const del = buttons.find((b) => b.textContent?.includes('Borrar'))!;
    expect(del.classList.contains('category-detail__action--wide')).toBe(true);
  });
});
