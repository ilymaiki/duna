import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { DataStore } from '../../../data/data-store';
import type { AppData } from '../../../data/models';
import { createDefaultData } from '../../../data/storage/default-data';
import { addDays, isoDate } from '../../../data/values/date';
import { shortDateLabel } from './short-date-label';
import { GoBack } from '../../../shared/go-back/go-back';
import { ExpenseForm } from './expense-form';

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
  query?: Record<string, string>;
  archived?: string;
  extra?: number;
  shortcuts?: string[];
  addExpense?: (...args: unknown[]) => Promise<string | null>;
}

function render(options: RenderOptions = {}) {
  const initial = createDefaultData();
  if (options.archived) {
    initial.categories.find((c) => c.id === options.archived)!.archived = true;
  }
  for (let index = 0; index < (options.extra ?? 0); index++) {
    initial.categories.push({
      ...initial.categories[0],
      id: `extra${index}`,
      name: `Extra ${index}`,
    });
  }
  if (options.shortcuts) {
    initial.shortcuts = options.shortcuts;
  }
  const store = {
    status: signal('ready'),
    data: signal<AppData | null>(initial),
    addExpense: vi.fn(options.addExpense ?? (async () => 'new-id')),
  };
  const goBack = { go: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: DataStore, useValue: store },
      { provide: GoBack, useValue: goBack },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(options.query ?? {}) } },
      },
    ],
  });
  const fixture = TestBed.createComponent(ExpenseForm);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const field = (id: string) => el.querySelector<HTMLInputElement>(`#expense-form-${id}`)!;
  const type = (id: string, value: string) => {
    const input = field(id);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const radios = () =>
    Array.from(el.querySelectorAll<HTMLInputElement>('[role="radiogroup"] input[type="radio"]'));
  const pick = (index: number) => {
    radios()[index].click();
    fixture.detectChanges();
  };
  const more = () =>
    Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Más',
    )!;
  const dateButton = () => el.querySelector<HTMLButtonElement>('.expense-form__date')!;
  const datePicker = () => el.querySelector('dn-date-picker dialog')!;
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
  };
  return {
    el,
    fixture,
    store,
    goBack,
    field,
    type,
    radios,
    pick,
    submit,
    more,
    dateButton,
    datePicker,
  };
}

describe('ExpenseForm', () => {
  it('starts empty with today as the date and no category', () => {
    const { el, field, radios, dateButton } = render();
    expect(el.querySelector('h2')?.textContent).toContain('Añadir gasto');
    expect(field('amount').value).toBe('');
    expect(dateButton().textContent).toContain(shortDateLabel(isoDate(new Date())));
    expect(el.querySelector('input[type="date"]')).toBeNull();
    expect(radios().some((r) => r.checked)).toBe(false);
  });

  it('shows the errors only after trying to save, and saves nothing', async () => {
    const { el, submit, store } = render();
    expect(el.querySelector('[role="alert"]')).toBeNull();
    await submit();
    expect(el.textContent).toContain('Escribe un importe');
    expect(el.textContent).toContain('Elige una categoría');
    expect(el.textContent).toContain('Escribe un título');
    expect(store.addExpense).not.toHaveBeenCalled();
  });

  it('adds a valid expense and goes back', async () => {
    const { type, pick, submit, store, goBack, radios } = render();
    type('amount', '12,5');
    pick(0);
    type('title', ' Café ');
    type('description', 'Compra');
    await submit();
    expect(store.addExpense).toHaveBeenCalledWith({
      categoryId: radios()[0].value,
      title: 'Café',
      amountCents: 1250,
      date: isoDate(new Date()),
      description: 'Compra',
    });
    expect(goBack.go).toHaveBeenCalledWith('/');
  });

  it('shows only the pinned categories plus a More button', () => {
    const { radios, more, el } = render({ extra: 2, shortcuts: ['leisure', 'housing'] });
    expect(radios().map((r) => r.value)).toEqual(['leisure', 'housing']);
    expect(more().getAttribute('aria-haspopup')).toBe('dialog');
    expect(more().type).toBe('button');
    expect(el.querySelector('dn-category-picker dialog[open]')).toBeNull();
  });

  it('shows only More when nothing is pinned', () => {
    const { radios, more } = render({ shortcuts: [] });
    expect(radios()).toEqual([]);
    expect(more()).toBeTruthy();
  });

  it('picks an unpinned category from the picker and keeps the other data', async () => {
    const { el, fixture, more, radios, type, submit, store } = render({
      extra: 1,
      shortcuts: ['leisure'],
    });
    type('amount', '3');
    type('title', 'Pan');
    more().click();
    fixture.detectChanges();
    const dialog = el.querySelector('dn-category-picker dialog')!;
    expect(dialog.hasAttribute('open')).toBe(true);
    dialog.querySelector<HTMLButtonElement>('button[aria-label="Siguientes"]')!.click();
    fixture.detectChanges();
    const option = Array.from(
      dialog.querySelectorAll<HTMLButtonElement>('.category-picker__option'),
    ).find((b) => b.textContent?.includes('Extra 0'))!;
    option.click();
    fixture.detectChanges();
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(el.querySelector('dialog[open]')).toBeTruthy();
    expect(radios().map((r) => r.value)).toEqual(['leisure', 'extra0']);
    expect(radios()[1].checked).toBe(true);
    await submit();
    expect(store.addExpense).toHaveBeenCalledWith(
      expect.objectContaining({ categoryId: 'extra0', title: 'Pan', amountCents: 300 }),
    );
  });

  it('keeps the form open when the picker is closed', () => {
    const { el, fixture, more, goBack } = render({ shortcuts: ['leisure'] });
    more().click();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('dn-category-picker button[aria-label="Cerrar"]')!.click();
    fixture.detectChanges();
    expect(goBack.go).not.toHaveBeenCalled();
    expect(el.querySelector('dialog[open]')).toBeTruthy();
  });

  it('shows a category from ?category= that is not pinned as selected', () => {
    const { radios } = render({ extra: 1, shortcuts: ['leisure'], query: { category: 'extra0' } });
    expect(radios().map((r) => r.value)).toEqual(['leisure', 'extra0']);
    expect(radios()[1].checked).toBe(true);
  });

  it('sets yesterday with the quick button', async () => {
    const { el, fixture, type, pick, submit, store, dateButton } = render();
    type('amount', '1');
    pick(0);
    type('title', 'Pan');
    const yesterday = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Ayer',
    )!;
    yesterday.click();
    fixture.detectChanges();
    const expected = addDays(isoDate(new Date()), -1);
    expect(dateButton().textContent).toContain(shortDateLabel(expected));
    expect(yesterday.getAttribute('aria-pressed')).toBe('true');
    expect(dateButton().getAttribute('aria-pressed')).toBe('false');
    await submit();
    expect(store.addExpense).toHaveBeenCalledWith(expect.objectContaining({ date: expected }));
  });

  it('picks a date in the calendar and saves it', async () => {
    const { el, fixture, type, pick, submit, store, dateButton, datePicker } = render();
    type('amount', '1');
    pick(0);
    type('title', 'Pan');
    expect(datePicker().hasAttribute('open')).toBe(false);
    dateButton().click();
    fixture.detectChanges();
    expect(datePicker().hasAttribute('open')).toBe(true);
    const today = isoDate(new Date());
    const target = `${today.slice(0, 8)}01`;
    const day = el.querySelector<HTMLButtonElement>('dn-date-picker .date-picker__day')!;
    day.click();
    fixture.detectChanges();
    expect(datePicker().hasAttribute('open')).toBe(false);
    expect(el.querySelector('dialog[open]')).toBeTruthy();
    expect(dateButton().textContent).toContain(shortDateLabel(target));
    expect(dateButton().getAttribute('aria-pressed')).toBe(
      String(target !== today && target !== addDays(today, -1)),
    );
    await submit();
    expect(store.addExpense).toHaveBeenCalledWith(expect.objectContaining({ date: target }));
  });

  it('keeps the form open when the calendar is closed', () => {
    const { el, fixture, goBack, dateButton } = render();
    dateButton().click();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('dn-date-picker button[aria-label="Cerrar"]')!.click();
    fixture.detectChanges();
    expect(goBack.go).not.toHaveBeenCalled();
    expect(el.querySelector('dialog[open]')).toBeTruthy();
  });

  it('preselects the category from ?category=', () => {
    const { radios } = render({ query: { category: 'leisure' } });
    expect(radios().find((r) => r.checked)?.value).toBe('leisure');
  });

  it('ignores an archived or unknown ?category=', () => {
    const archived = render({ query: { category: 'leisure' }, archived: 'leisure' });
    expect(archived.radios().some((r) => r.checked)).toBe(false);
    expect(archived.radios().some((r) => r.value === 'leisure')).toBe(false);
    TestBed.resetTestingModule();
    const unknown = render({ query: { category: 'nope' } });
    expect(unknown.radios().some((r) => r.checked)).toBe(false);
  });

  it('says it could not save when adding fails or rejects', async () => {
    const failed = render({ addExpense: async () => null });
    failed.type('amount', '1');
    failed.pick(0);
    failed.type('title', 'Pan');
    await failed.submit();
    expect(failed.el.textContent).toContain('No se ha podido guardar');
    expect(failed.goBack.go).not.toHaveBeenCalled();
    TestBed.resetTestingModule();
    const rejected = render({ addExpense: () => Promise.reject(new Error('disk full')) });
    rejected.type('amount', '1');
    rejected.pick(0);
    rejected.type('title', 'Pan');
    await rejected.submit();
    expect(rejected.el.textContent).toContain('No se ha podido guardar');
  });

  it('goes back with Cancelar and with the close button', () => {
    const { el, goBack } = render();
    Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
      .find((b) => b.textContent?.trim() === 'Cancelar')!
      .click();
    el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar"]')!.click();
    expect(goBack.go).toHaveBeenCalledTimes(2);
    expect(goBack.go).toHaveBeenCalledWith('/');
  });
});
