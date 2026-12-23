import { type CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { DataStore, type DataStatus } from '../../../../data/data-store';
import { createDefaultData } from '../../../../data/storage/default-data';
import type { AppData } from '../../../../data/models';
import { monthKey } from '../../../../data/values/dates/month';
import { Home } from './home';

interface RenderOptions {
  removeResult?: boolean | Error;
  moveResult?: boolean | Error;
  addResult?: boolean | Error;
}

function outcome(result: boolean | Error): () => Promise<boolean> {
  return result instanceof Error ? () => Promise.reject(result) : () => Promise.resolve(result);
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

function render(
  status: DataStatus,
  data: AppData | null,
  query: Record<string, string> = {},
  options: RenderOptions = {},
) {
  const dataState = signal(data);
  const store = {
    status: signal(status),
    data: dataState,
    removeShortcut: vi.fn(outcome(options.removeResult ?? true)),
    moveShortcut: vi.fn(outcome(options.moveResult ?? true)),
    addShortcut: vi.fn(async (id: string) => {
      if (options.addResult instanceof Error) {
        throw options.addResult;
      }
      if (options.addResult === false) {
        return false;
      }
      dataState.update((current) =>
        current === null ? null : { ...current, shortcuts: [...current.shortcuts, id] },
      );
      return true;
    }),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: store },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(query) } },
      },
    ],
  });
  const router = TestBed.inject(Router);
  const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
  const fixture: ComponentFixture<Home> = TestBed.createComponent(Home);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, fixture, navigate, store };
}

function buttonByText(el: HTMLElement, text: string): HTMLButtonElement | undefined {
  return Array.from(el.querySelectorAll('button')).find(
    (button) => button.textContent?.trim() === text,
  );
}

function enterEditing(el: HTMLElement, fixture: ComponentFixture<Home>): void {
  el.querySelector<HTMLButtonElement>('button[aria-label="Editar fijadas"]')!.click();
  fixture.detectChanges();
}

function drop(fixture: ComponentFixture<Home>, previousIndex: number, currentIndex: number): void {
  const dropList = fixture.debugElement.query(By.directive(CdkDropList)).injector.get(CdkDropList);
  dropList.dropped.emit({ previousIndex, currentIndex } as unknown as CdkDragDrop<unknown>);
}

describe('Home', () => {
  it('has no header icons nor fixed add button', () => {
    const { el } = render('ready', createDefaultData());
    expect(el.querySelector('header dn-icon')).toBeNull();
    expect(el.querySelector('a[aria-label="Añadir gasto"]')).toBeNull();
  });

  it('shows the total and no legend when nothing is spent', () => {
    const { el } = render('ready', createDefaultData());
    expect(el.textContent).toContain('Gastado este mes');
    expect(el.querySelector('.month-card__legend')).toBeNull();
    expect(el.querySelectorAll('.c-progress__segment').length).toBe(0);
  });

  it('shows one legend item and segment per category with spending', () => {
    const data = createDefaultData();
    const today = `${monthKey(new Date())}-01`;
    data.expenses = [
      { id: 'e1', categoryId: 'groceries', title: 'Compra', amountCents: 3000, date: today },
      { id: 'e2', categoryId: 'transport', title: 'Metro', amountCents: 1000, date: today },
    ];
    const { el } = render('ready', data);
    const legend = Array.from(el.querySelectorAll('.month-card__legend-item')).map((item) =>
      item.textContent?.trim(),
    );
    expect(legend).toEqual(['Supermercado', 'Transporte']);
    expect(el.querySelectorAll('.c-progress__segment').length).toBe(2);
  });

  it('shows an error message and no total when the data cannot be read', () => {
    const { el } = render('error', null);
    expect(el.textContent).toContain('No se han podido leer los datos');
    expect(el.textContent).not.toContain('Gastado este mes');
    expect(el.querySelector('main > p.c-heading')).toBeNull();
  });

  it('asks for a limit instead of showing what is left when there are no limits', () => {
    const { el } = render('ready', createDefaultData());
    expect(el.textContent).not.toContain('Te queda');
    expect(el.textContent).toContain('Pon un límite a una categoría');
  });

  it('shows what is left of the limits next to the spending', () => {
    const data = createDefaultData();
    const month = monthKey(new Date());
    data.expenses = [
      {
        id: 'e1',
        categoryId: 'groceries',
        title: 'Compra',
        amountCents: 4530,
        date: `${month}-01`,
      },
    ];
    data.limits = [{ categoryId: 'groceries', month, amountCents: 20000 }];
    const { el } = render('ready', data);
    expect(el.textContent).toContain('Te queda');
    expect(el.querySelector('.month-card__remaining')?.textContent).toMatch(/154,70\s€/);
    expect(el.textContent).toMatch(/de 200,00\s€ de límites/);
    expect(el.querySelector('.month-card__stat--over')).toBeNull();
  });

  it('says how much the limits were exceeded by', () => {
    const data = createDefaultData();
    const month = monthKey(new Date());
    data.expenses = [
      { id: 'e1', categoryId: 'leisure', title: 'Cena', amountCents: 6200, date: `${month}-01` },
    ];
    data.limits = [{ categoryId: 'leisure', month, amountCents: 5000 }];
    const { el } = render('ready', data);
    expect(el.textContent).toContain('Excedido');
    expect(el.querySelector('.month-card__remaining')?.textContent).toMatch(/12,00\s€/);
    expect(el.querySelector('.month-card__stat--over')).toBeTruthy();
  });

  it('shows only the shortcut cards in the order of the shortcuts', () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el } = render('ready', data);
    const cards = Array.from(el.querySelectorAll('dn-category-card'));
    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('Ocio');
    expect(cards[1].textContent).toContain('Piso');
  });

  it('links every shortcut to its category detail and nothing else', () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el } = render('ready', data);
    const links = Array.from(el.querySelectorAll('a.shortcut-list__link'));
    expect(links.length).toBe(2);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/categories/leisure',
      '/categories/housing',
    ]);
    expect(
      links.map((link) => link.querySelector('dn-category-card')?.textContent?.trim()),
    ).toEqual([expect.stringContaining('Ocio'), expect.stringContaining('Piso')]);
  });

  it('says there are no shortcuts when the list is empty', () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el } = render('ready', data);
    expect(el.querySelectorAll('dn-category-card').length).toBe(0);
    expect(el.querySelectorAll('a.shortcut-list__link').length).toBe(0);
    expect(el.textContent).toContain('No tienes fijadas');
  });

  it('keeps counting every category in the totals', () => {
    const data = createDefaultData();
    data.shortcuts = ['housing'];
    const month = monthKey(new Date());
    data.expenses = [
      {
        id: 'e1',
        categoryId: 'groceries',
        title: 'Compra',
        amountCents: 3000,
        date: `${month}-01`,
      },
    ];
    const { el } = render('ready', data);
    expect(el.querySelector('.month-card__total')?.textContent).toMatch(/30,00\s€/);
    expect(el.querySelectorAll('.month-card__legend-item').length).toBe(1);
  });

  it('greets the user by name above the summary', () => {
    const data = createDefaultData();
    data.settings.name = 'Ana';
    const { el } = render('ready', data);
    const greeting = el.querySelector('main > p.c-heading');
    expect(greeting?.textContent).toBeTruthy();
    expect(greeting?.nextElementSibling?.tagName).toBe('DN-MONTH-CARD');
  });

  it('shows the shortcuts heading and the edit button', () => {
    const { el, navigate } = render('ready', createDefaultData());
    expect(el.querySelector('h2')?.textContent).toBe('Fijadas');
    const edit = el.querySelector<HTMLButtonElement>('button[aria-label="Editar fijadas"]');
    expect(edit).not.toBeNull();
    expect(edit?.querySelector('dn-icon')?.innerHTML).toContain('M4 20l1-4L16 5l3 3L8 19z');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('enters editing with the pencil and leaves with Listo', () => {
    const { el, fixture } = render('ready', createDefaultData());
    enterEditing(el, fixture);
    expect(el.querySelector('button[aria-label="Editar fijadas"]')).toBeNull();
    expect(buttonByText(el, 'Listo')).toBeTruthy();
    expect(el.querySelectorAll('li.shortcut-list__item--editing').length).toBe(5);
    expect(el.querySelectorAll('dn-category-card').length).toBe(5);
    expect(el.querySelectorAll('a.shortcut-list__link:not([href])').length).toBe(5);

    buttonByText(el, 'Listo')!.click();
    fixture.detectChanges();
    expect(buttonByText(el, 'Listo')).toBeUndefined();
    expect(el.querySelector('button[aria-label="Editar fijadas"]')).not.toBeNull();
    expect(el.querySelectorAll('dn-category-card').length).toBe(5);
  });

  it('opens the add dialog in editing with ?edit=1&add=1 and clears the url', () => {
    const { el, navigate } = render('ready', createDefaultData(), { edit: '1', add: '1' });
    expect(buttonByText(el, 'Listo')).toBeTruthy();
    expect(el.querySelector('dn-shortcut-add')).not.toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/'], { replaceUrl: true });
  });

  it('keeps the page fitted to the screen except while editing', () => {
    const { el, fixture } = render('ready', createDefaultData());
    expect(el.classList.contains('l-page--fit')).toBe(true);
    enterEditing(el, fixture);
    expect(el.classList.contains('l-page--fit')).toBe(false);
  });

  it('starts in editing with ?edit=1 and removes the parameter from the url', () => {
    const { el, navigate } = render('ready', createDefaultData(), { edit: '1' });
    expect(el.querySelector('button[aria-label="Editar fijadas"]')).toBeNull();
    expect(buttonByText(el, 'Listo')).toBeTruthy();
    expect(el.querySelectorAll('li.shortcut-list__item--editing').length).toBe(5);
    expect(navigate).toHaveBeenCalledWith(['/'], { replaceUrl: true });
  });

  it('keeps the cards in editing and adds a handle and a remove button to each', () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    const items = Array.from(el.querySelectorAll<HTMLElement>('li.shortcut-list__item'));
    expect(items.length).toBe(2);
    expect(
      items.map((item) => item.querySelector('.category-card__name')?.textContent?.trim()),
    ).toEqual(['Ocio', 'Piso']);
    expect(items[0].querySelector('.category-card--editing')).not.toBeNull();
    const handle = items[0].querySelector<HTMLButtonElement>('[aria-label="Mover"]');
    expect(handle).not.toBeNull();
    expect(handle?.hasAttribute('inert')).toBe(false);
    expect(handle?.querySelector('dn-icon')?.innerHTML).toContain('r="1.4"');
    const remove = items[0].querySelector<HTMLButtonElement>(
      'button[aria-label="Quitar Ocio de fijadas"]',
    );
    expect(remove).not.toBeNull();
    expect(remove?.querySelector('dn-icon')).not.toBeNull();
  });

  it('keeps the handle and remove button inert outside editing', () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure'];
    const { el } = render('ready', data);
    expect(el.querySelector('.shortcut-list__handle')?.hasAttribute('inert')).toBe(true);
    expect(el.querySelector('.shortcut-list__remove')?.hasAttribute('inert')).toBe(true);
    expect(el.querySelector('.category-card--editing')).toBeNull();
  });

  it('removes a shortcut from its row button', async () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el, fixture, store } = render('ready', data);
    enterEditing(el, fixture);
    el.querySelector<HTMLButtonElement>('button[aria-label="Quitar Ocio de fijadas"]')!.click();
    await fixture.whenStable();
    expect(store.removeShortcut).toHaveBeenCalledWith('leisure');
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('moves a shortcut when it is dropped', async () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing', 'transport'];
    const { el, fixture, store } = render('ready', data);
    enterEditing(el, fixture);
    drop(fixture, 2, 0);
    await fixture.whenStable();
    expect(store.moveShortcut).toHaveBeenCalledWith(2, 0);
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('does not save a drop that keeps the same position', async () => {
    const { el, fixture, store } = render('ready', createDefaultData());
    enterEditing(el, fixture);
    drop(fixture, 1, 1);
    await fixture.whenStable();
    expect(store.moveShortcut).not.toHaveBeenCalled();
  });

  it('shows the add button disabled with the maximum message with 5 shortcuts', () => {
    const { el, fixture } = render('ready', createDefaultData());
    enterEditing(el, fixture);
    const add = buttonByText(el, 'Añadir');
    expect(add?.disabled).toBe(true);
    expect(el.textContent).toContain('Máximo 5');
  });

  it('enables the add button and hides the maximum message with fewer shortcuts', () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    const add = buttonByText(el, 'Añadir');
    expect(add?.disabled).toBe(false);
    expect(add?.querySelector('dn-icon')).not.toBeNull();
    expect(el.textContent).not.toContain('Máximo 5');
  });

  it('shows an error when removing a shortcut fails', async () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure'];
    const { el, fixture } = render('ready', data, {}, { removeResult: false });
    enterEditing(el, fixture);
    el.querySelector<HTMLButtonElement>('button[aria-label="Quitar Ocio de fijadas"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
  });

  it('shows an error when removing a shortcut throws', async () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure'];
    const { el, fixture } = render('ready', data, {}, { removeResult: new Error('x') });
    enterEditing(el, fixture);
    el.querySelector<HTMLButtonElement>('button[aria-label="Quitar Ocio de fijadas"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
  });

  it('shows an error when moving a shortcut fails', async () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el, fixture } = render('ready', data, {}, { moveResult: false });
    enterEditing(el, fixture);
    drop(fixture, 1, 0);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
  });

  it('shows an error when moving a shortcut throws', async () => {
    const data = createDefaultData();
    data.shortcuts = ['leisure', 'housing'];
    const { el, fixture } = render('ready', data, {}, { moveResult: new Error('x') });
    enterEditing(el, fixture);
    drop(fixture, 1, 0);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
  });

  function openAdd(el: HTMLElement, fixture: ComponentFixture<Home>): HTMLDialogElement {
    buttonByText(el, 'Añadir')!.click();
    fixture.detectChanges();
    return el.querySelector<HTMLDialogElement>('dialog[open]')!;
  }

  function typeQuery(
    el: HTMLElement,
    fixture: ComponentFixture<Home>,
    text: string,
  ): HTMLInputElement {
    const input = el
      .querySelector<HTMLDialogElement>('dialog[open]')!
      .querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return input;
  }

  function optionNames(dialog: HTMLElement): (string | undefined)[] {
    return Array.from(dialog.querySelectorAll('.c-row')).map((option) =>
      option.textContent?.trim(),
    );
  }

  it('opens the add dialog with a search field from the editing button', () => {
    const data = createDefaultData();
    data.shortcuts = ['housing'];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    const dialog = openAdd(el, fixture);
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector('h2')?.textContent).toBe('Añadir fijada');
    const search = dialog.querySelector<HTMLInputElement>('input[type="search"]');
    expect(search?.placeholder).toBe('Buscar categoría');
    expect(search?.getAttribute('aria-label')).toBe('Buscar categoría');
    expect(dialog.querySelector('dn-icon')).not.toBeNull();
  });

  it('lists the available categories with icon and name in the JSON order', () => {
    const data = createDefaultData();
    data.shortcuts = ['housing'];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    const dialog = openAdd(el, fixture);
    expect(optionNames(dialog)).toEqual(['Supermercado', 'Transporte', 'Ocio', 'Esporádicos']);
    const first = dialog.querySelector<HTMLElement>('.c-row')!;
    const icon = first.querySelector<HTMLElement>('.c-icon-badge')!;
    expect(icon.querySelector('dn-icon')?.innerHTML).toContain('M7 3v6a2.5 2.5 0 0 0 5 0V3');
    expect(icon.getAttribute('style')).toContain('--dn-sys-color-category-2');
    expect(dialog.querySelector('a.c-option-list__link')).not.toBeNull();
  });

  it('filters the available categories without case or accents', () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    openAdd(el, fixture);
    typeQuery(el, fixture, 'ESPORADICOS');
    expect(optionNames(el.querySelector('dialog[open]')!)).toEqual(['Esporádicos']);
  });

  it('says there are no categories when none is available and no results with a search', () => {
    const data = createDefaultData();
    data.categories = data.categories.filter((category) => category.id === 'housing');
    data.shortcuts = ['housing'];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    const dialog = openAdd(el, fixture);
    expect(
      dialog
        .querySelector('.c-option-list > .c-message:not(.c-message--error)')
        ?.textContent?.trim(),
    ).toBe('No hay categorías');
    expect(dialog.querySelector('a.c-option-list__link')).not.toBeNull();

    typeQuery(el, fixture, 'zzz');
    expect(
      el
        .querySelector('dialog[open] .c-option-list > .c-message:not(.c-message--error)')
        ?.textContent?.trim(),
    ).toBe('No hay resultados');
    expect(el.querySelector('dialog[open] a.c-option-list__link')).not.toBeNull();
  });

  it('links to create a category with the trimmed search as its name', () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    openAdd(el, fixture);
    const link = el.querySelector<HTMLAnchorElement>('dialog[open] a.c-option-list__link')!;
    expect(link.getAttribute('href')).toBe('/categories/new?from=home');
    expect(link.textContent?.trim()).toBe('Créala');
    expect(el.querySelector('dialog[open] .c-message--hint')?.textContent).toContain(
      '¿No existe la categoría que buscas?',
    );

    typeQuery(el, fixture, '  ocio  ');
    const href = link.getAttribute('href')!;
    const params = new URLSearchParams(href.split('?')[1]);
    expect(href.startsWith('/categories/new?')).toBe(true);
    expect(params.get('from')).toBe('home');
    expect(params.get('name')).toBe('ocio');

    typeQuery(el, fixture, '');
    expect(link.getAttribute('href')).toBe('/categories/new?from=home');
  });

  it('adds a shortcut from the dialog, closes it and shows the new row in editing', async () => {
    const data = createDefaultData();
    data.shortcuts = ['housing'];
    const { el, fixture, store } = render('ready', data);
    enterEditing(el, fixture);
    openAdd(el, fixture);
    const option = Array.from(el.querySelectorAll<HTMLButtonElement>('dialog[open] .c-row')).find(
      (button) => button.textContent?.trim() === 'Supermercado',
    )!;
    option.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.addShortcut).toHaveBeenCalledWith('groceries');
    expect(el.querySelector('dialog[open]')).toBeNull();
    const rows = Array.from(el.querySelectorAll('li.shortcut-list__item .category-card__name')).map(
      (name) => name.textContent?.trim(),
    );
    expect(rows).toEqual(['Piso', 'Supermercado']);
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('shows an error and keeps the dialog open when adding fails', async () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el, fixture, store } = render('ready', data, {}, { addResult: false });
    enterEditing(el, fixture);
    openAdd(el, fixture);
    el.querySelector<HTMLButtonElement>('dialog[open] .c-row')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.addShortcut).toHaveBeenCalled();
    expect(el.querySelector('dialog[open]')).not.toBeNull();
    expect(el.querySelector('dialog[open] [role="alert"]')?.textContent).toContain(
      'No se ha podido guardar',
    );
  });

  it('shows the same error when adding throws', async () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el, fixture } = render('ready', data, {}, { addResult: new Error('x') });
    enterEditing(el, fixture);
    openAdd(el, fixture);
    el.querySelector<HTMLButtonElement>('dialog[open] .c-row')!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('dialog[open]')).not.toBeNull();
    expect(el.querySelector('dialog[open] [role="alert"]')?.textContent).toContain(
      'No se ha podido guardar',
    );
  });

  it('opens the add dialog from the empty state add button', () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el, fixture } = render('ready', data);
    expect(el.textContent).toContain('No tienes fijadas');
    expect(el.querySelector('dialog[open]')).toBeNull();
    const dialog = openAdd(el, fixture);
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector('h2')?.textContent).toBe('Añadir fijada');
    expect(dialog.querySelector('input[type="search"]')).not.toBeNull();
  });

  it('clears the search when the add dialog is closed and opened again', () => {
    const data = createDefaultData();
    data.shortcuts = [];
    const { el, fixture } = render('ready', data);
    enterEditing(el, fixture);
    openAdd(el, fixture);
    typeQuery(el, fixture, 'ocio');
    el.querySelector<HTMLButtonElement>('dialog[open] button[aria-label="Cerrar"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('dialog[open]')).toBeNull();

    const dialog = openAdd(el, fixture);
    expect(dialog.querySelector<HTMLInputElement>('input[type="search"]')?.value).toBe('');
    expect(optionNames(dialog).length).toBe(5);
  });
});
