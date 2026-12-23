import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { createDefaultData } from '../../../../data/storage/default-data';
import type { AppData } from '../../../../data/models';
import { GoBack } from '../../../../shared/go-back/go-back';
import { CategoryForm } from './category-form';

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

interface RenderOptions {
  id?: string;
  query?: Record<string, string>;
  shortcuts?: string[];
  createCategory?: (...args: unknown[]) => Promise<string | null>;
  updateCategory?: (...args: unknown[]) => Promise<boolean>;
}

function render(options: RenderOptions = {}) {
  const initial = createDefaultData();
  initial.shortcuts = options.shortcuts ?? ['housing'];
  initial.limits = [{ categoryId: 'leisure', month: '2020-01', amountCents: 12050 }];
  const store = {
    status: signal('ready'),
    data: signal<AppData | null>(initial),
    createCategory: vi.fn(options.createCategory ?? (async () => 'new-id')),
    updateCategory: vi.fn(options.updateCategory ?? (async () => true)),
    addShortcut: vi.fn(async () => true),
  };
  const router = { navigate: vi.fn(async () => true) };
  const goBack = { go: vi.fn() };
  const params = options.id ? { id: options.id } : {};
  TestBed.configureTestingModule({
    providers: [
      { provide: DataStore, useValue: store },
      { provide: Router, useValue: router },
      { provide: GoBack, useValue: goBack },
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            paramMap: convertToParamMap(params),
            queryParamMap: convertToParamMap(options.query ?? {}),
          },
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(CategoryForm);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const field = (id: string) => el.querySelector<HTMLInputElement>(`#category-form-${id}`);
  const type = (id: string, value: string) => {
    const input = field(id)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
  };
  return { el, fixture, store, router, goBack, field, type, submit };
}

describe('CategoryForm', () => {
  it('starts a new category with other, the first free color and no limit', () => {
    const { el, field } = render();
    expect(el.querySelector('h2')?.textContent).toContain('Nueva categoría');
    expect(field('name')!.value).toBe('');
    expect(field('limit')!.placeholder).toBe('Sin límite');
    expect(field('limit')!.value).toBe('');
    const checkedIcon = el.querySelector<HTMLInputElement>('dn-icon-picker input:checked');
    expect(checkedIcon?.getAttribute('aria-label')).toBe('Otros');
    const checkedColor = el.querySelector<HTMLInputElement>('dn-color-picker input:checked');
    expect(checkedColor?.getAttribute('aria-label')).toBe('Color 6');
  });

  it('writes the name from ?name=', () => {
    const { field } = render({ query: { name: 'Gym' } });
    expect(field('name')!.value).toBe('Gym');
  });

  it('shows the shortcut switch off, and hides it with from=home', () => {
    const shown = render();
    expect(shown.field('shortcut')!.checked).toBe(false);
    expect(shown.field('shortcut')!.disabled).toBe(false);
    TestBed.resetTestingModule();
    const hidden = render({ query: { from: 'home' } });
    expect(hidden.field('shortcut')).toBeNull();
  });

  it('disables the switch with five shortcuts and says so', () => {
    const { el, field } = render({
      shortcuts: ['housing', 'groceries', 'transport', 'leisure', 'sporadic'],
    });
    expect(field('shortcut')!.disabled).toBe(true);
    expect(el.textContent).toContain('Ya tienes 5 fijadas');
  });

  it('shows the errors only after trying to save, and saves nothing', async () => {
    const { el, type, submit, store } = render();
    expect(el.querySelector('[role="alert"]')).toBeNull();
    await submit();
    expect(el.textContent).toContain('Escribe un nombre');
    type('name', 'ocio');
    type('limit', 'abc');
    expect(el.textContent).toContain('Ya existe una categoría con ese nombre');
    expect(el.textContent).toContain('Importe no válido');
    await submit();
    expect(store.createCategory).not.toHaveBeenCalled();
  });

  it('creates the category and goes to its detail replacing the url', async () => {
    const { type, submit, store, router, field, fixture } = render();
    type('name', ' Gimnasio ');
    type('description', 'Cuota');
    type('limit', '30,5');
    field('shortcut')!.click();
    fixture.detectChanges();
    await submit();
    expect(store.createCategory).toHaveBeenCalledWith(
      { name: 'Gimnasio', description: 'Cuota', icon: 'other', color: 6, limitCents: 3050 },
      { addShortcut: true },
    );
    expect(router.navigate).toHaveBeenCalledWith(['/categories', 'new-id'], { replaceUrl: true });
  });

  it('creates without a shortcut and asks to pin it with from=home', async () => {
    const { el, type, submit, store, router, goBack } = render({ query: { from: 'home' } });
    type('name', 'Gimnasio');
    await submit();
    expect(store.createCategory).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Gimnasio' }),
      { addShortcut: false },
    );
    expect(el.querySelector('h2')?.textContent).toContain('¿Fijar categoría?');
    expect(el.textContent).toContain('Gimnasio');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(goBack.go).not.toHaveBeenCalled();
  });

  it('pins the new category and returns to home in edit mode when answering yes', async () => {
    const { el, fixture, type, submit, store, router } = render({ query: { from: 'home' } });
    type('name', 'Gimnasio');
    await submit();
    Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent?.trim() === 'Sí')!
      .click();
    await fixture.whenStable();
    expect(store.addShortcut).toHaveBeenCalledWith('new-id');
    expect(router.navigate).toHaveBeenCalledWith(['/'], {
      queryParams: { edit: '1' },
      replaceUrl: true,
    });
  });

  it('goes back to the add dialog without pinning when answering no', async () => {
    const { el, fixture, type, submit, store, router } = render({ query: { from: 'home' } });
    type('name', 'Gimnasio');
    await submit();
    Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent?.trim() === 'No')!
      .click();
    await fixture.whenStable();
    expect(store.addShortcut).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/'], {
      queryParams: { edit: '1', add: '1' },
      replaceUrl: true,
    });
  });

  it('cancels and reopens the add dialog on home without creating with from=home', () => {
    const { el, store, router, goBack } = render({ query: { from: 'home' } });
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
    buttons.find((b) => b.textContent?.trim() === 'Cancelar')!.click();
    el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar"]')!.click();
    expect(router.navigate).toHaveBeenCalledTimes(2);
    expect(router.navigate).toHaveBeenCalledWith(['/'], {
      queryParams: { edit: '1', add: '1' },
      replaceUrl: true,
    });
    expect(store.createCategory).not.toHaveBeenCalled();
    expect(goBack.go).not.toHaveBeenCalled();
  });

  it('says it could not save when creating fails', async () => {
    const { el, type, submit, router } = render({ createCategory: async () => null });
    type('name', 'Gimnasio');
    await submit();
    expect(el.textContent).toContain('No se ha podido guardar');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('says it could not save when writing rejects', async () => {
    const { el, type, submit } = render({
      createCategory: () => Promise.reject(new Error('disk full')),
    });
    type('name', 'Gimnasio');
    await submit();
    expect(el.textContent).toContain('No se ha podido guardar');
  });

  it('fills the form when editing, with the limit in force this month', () => {
    const { el, field } = render({ id: 'leisure' });
    expect(el.querySelector('h2')?.textContent).toContain('Editar categoría');
    expect(field('name')!.value).toBe('Ocio');
    expect(field('limit')!.value).toBe('120,50');
    expect(field('shortcut')).toBeNull();
    const checkedIcon = el.querySelector<HTMLInputElement>('dn-icon-picker input:checked');
    expect(checkedIcon?.getAttribute('aria-label')).toBe('Ocio');
  });

  it('updates the category and goes back to the detail', async () => {
    const { type, submit, store, goBack, router } = render({ id: 'leisure' });
    type('name', 'Salidas');
    type('limit', '');
    await submit();
    expect(store.updateCategory).toHaveBeenCalledWith(
      'leisure',
      expect.objectContaining({ name: 'Salidas', limitCents: null }),
    );
    expect(goBack.go).toHaveBeenCalledWith('/categories/leisure');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('lets a category keep its own name when editing', async () => {
    const { submit, store } = render({ id: 'leisure' });
    await submit();
    expect(store.updateCategory).toHaveBeenCalledTimes(1);
  });

  it('shows the 404 page when the id does not exist', () => {
    const { el } = render({ id: 'nope' });
    expect(el.querySelector('form')).toBeNull();
    expect(el.textContent).toContain('Página no encontrada');
  });

  it('goes back with Cancelar and with the back button', () => {
    const { el, goBack } = render();
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
    buttons.find((b) => b.textContent?.trim() === 'Cancelar')!.click();
    el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar"]')!.click();
    expect(goBack.go).toHaveBeenCalledTimes(2);
  });
});
