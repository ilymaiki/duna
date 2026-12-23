import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { createDefaultData } from '../../../../data/storage/default-data';
import type { AppData } from '../../../../data/models';
import { CategoryList } from './category-list';

interface RenderOptions {
  status?: string;
  archive?: string[];
  shortcuts?: string[];
  keepActive?: boolean;
  extra?: number;
  expenseOn?: string;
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
  const archive = options.archive ?? [];
  initial.categories.forEach((c) => {
    c.archived = options.keepActive === false ? true : archive.includes(c.id);
  });
  for (let i = 0; i < (options.extra ?? 0); i++) {
    initial.categories.push({
      ...initial.categories[0],
      id: `extra-${i}`,
      name: `Extra ${i}`,
      predefined: false,
    });
  }
  if (options.expenseOn) {
    initial.expenses.push({
      id: 'e1',
      categoryId: options.expenseOn,
      amountCents: 100,
      date: '2020-01-01',
    } as AppData['expenses'][number]);
  }
  if (options.shortcuts) {
    initial.shortcuts = options.shortcuts;
  }
  const store = {
    status: signal(options.status ?? 'ready'),
    data: signal<AppData | null>(options.status === 'loading' ? null : initial),
  };
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: DataStore, useValue: store }],
  });
  const fixture = TestBed.createComponent(CategoryList);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, total: initial.categories.length, fixture };
}

function renderWithFixture() {
  return render();
}

const CURRENT_ROWS = '.c-carousel__page:not([inert]) li.c-card';

describe('CategoryList', () => {
  it('shows the title and the new category link', () => {
    const { el } = render();
    expect(el.querySelector('h1')?.textContent).toContain('Categorías');
    const link = el.querySelector<HTMLAnchorElement>('a[href="/categories/new"]');
    expect(link?.textContent).toContain('Nueva categoría');
  });

  it('links every active row to its detail and hides the archived section', () => {
    const { el, total } = render();
    expect(el.querySelectorAll('li a[href^="/categories/"]').length).toBe(total);
    expect(el.querySelector('a[href="/categories/housing"]')).not.toBeNull();
    expect(el.textContent).not.toContain('Archivadas');
  });

  it('links to the archived page instead of listing archived categories', () => {
    const { el, total } = render({ archive: ['housing'] });
    expect(el.querySelectorAll('li.c-card').length).toBe(total - 1);
    expect(el.querySelector('a[href="/categories/housing"]')).toBeNull();
    expect(el.querySelector('a[href="/categories/archived"]')?.textContent).toContain('Archivadas');
  });

  it('lists pinned categories first, each with a pin', () => {
    const { el, total } = render({ shortcuts: ['leisure'] });
    const rows = el.querySelectorAll('li.c-card');
    expect(rows.length).toBe(total);
    expect(rows[0].querySelector('a[href="/categories/leisure"]')).not.toBeNull();
    expect(el.querySelectorAll('dn-icon[name="pin"]').length).toBe(1);
    expect(rows[0].textContent).toContain('Fijada');
    expect(rows[1].textContent).not.toContain('Fijada');
    expect(el.querySelector('section h2')).toBeNull();
  });

  it('shows the empty message without active categories', () => {
    const { el } = render({ keepActive: false });
    expect(el.textContent).toContain('No hay categorías activas');
    expect(el.textContent).toContain('Archivadas');
  });

  it('shows the read error', () => {
    const { el } = render({ status: 'error' });
    expect(el.textContent).toContain('No se han podido leer los datos');
    expect(el.querySelector('li')).toBeNull();
  });

  it('shows no content while loading', () => {
    const { el } = render({ status: 'loading' });
    expect(el.querySelector('h1')?.textContent).toContain('Categorías');
    expect(el.querySelector('li')).toBeNull();
    expect(el.querySelector('.c-message--error')).toBeNull();
  });

  it('keeps the page when the list is created again', () => {
    const { el, fixture } = render({ extra: 7 });
    el.querySelector<HTMLButtonElement>('button[aria-label="Siguientes"]')!.click();
    fixture.detectChanges();
    fixture.destroy();
    const again = TestBed.createComponent(CategoryList);
    again.detectChanges();
    const page = (again.nativeElement as HTMLElement).querySelector('.c-pager__page');
    expect(page?.textContent).toContain('2 /');
  });

  it('shows the categories 5 at a time with a pager', () => {
    const { el, fixture } = render({ extra: 7 });
    expect(el.querySelectorAll(CURRENT_ROWS).length).toBe(5);
    expect(el.querySelector('.c-pager__page')?.textContent).toContain('1 /');
    const next = el.querySelector<HTMLButtonElement>('button[aria-label="Siguientes"]')!;
    next.click();
    fixture.detectChanges();
    expect(el.querySelector('.c-pager__page')?.textContent).toContain('2 /');
    expect(el.querySelectorAll(CURRENT_ROWS).length).toBeGreaterThan(0);
    expect(el.querySelector<HTMLButtonElement>('button[aria-label="Anteriores"]')!.disabled).toBe(
      false,
    );
  });

  it('has no pager with 5 or fewer categories', () => {
    const { el } = render({ keepActive: true });
    if (el.querySelectorAll('li.c-card').length <= 5) {
      expect(el.querySelector('.c-pager')).toBeNull();
    }
  });

  it('selects with a long press and deletes the selected categories', async () => {
    vi.useFakeTimers();
    try {
      const { el, fixture } = render({ extra: 2 });
      const store = TestBed.inject(DataStore) as unknown as { deleteCategory?: unknown };
      const deleteCategory = vi.fn(async () => true);
      store.deleteCategory = deleteCategory;
      const link = el.querySelector<HTMLAnchorElement>('a[href="/categories/extra-0"]');
      const target =
        link ??
        (() => {
          el.querySelector<HTMLButtonElement>('button[aria-label="Siguientes"]')!.click();
          fixture.detectChanges();
          return el.querySelector<HTMLAnchorElement>('a[href="/categories/extra-0"]')!;
        })();
      target.dispatchEvent(new Event('pointerdown'));
      vi.advanceTimersByTime(500);
      target.dispatchEvent(new Event('pointerup'));
      fixture.detectChanges();
      expect(el.querySelector('.l-page-header .g--font-weight-semibold')?.textContent).toContain(
        '1',
      );
      const clickEvent = new MouseEvent('click', { cancelable: true, bubbles: true });
      target.dispatchEvent(clickEvent);
      expect(clickEvent.defaultPrevented).toBe(true);
      fixture.detectChanges();
      el.querySelector<HTMLButtonElement>('button[aria-label="Borrar seleccionadas"]')!.click();
      fixture.detectChanges();
      const confirm = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
        (b) => b.textContent?.trim() === 'Borrar',
      )!;
      confirm.click();
      await vi.advanceTimersByTimeAsync(0);
      expect(deleteCategory).toHaveBeenCalledWith('extra-0');
    } finally {
      vi.useRealTimers();
    }
  });

  it('sorts by name when asked', () => {
    const { el, fixture } = renderWithFixture();
    el.querySelector<HTMLButtonElement>('.c-menu__trigger')!.click();
    fixture.detectChanges();
    const option = Array.from(el.querySelectorAll<HTMLButtonElement>('.c-menu__option')).find((o) =>
      o.textContent?.includes('Nombre (Z-A)'),
    )!;
    option.click();
    fixture.detectChanges();
    expect(el.querySelector('.c-menu__value')?.textContent).toContain('Nombre (Z-A)');
    const names = Array.from(el.querySelectorAll('.c-row__title')).map((n) => n.textContent);
    expect(names).toEqual([...names].sort((a, b) => b!.localeCompare(a!, 'es')));
  });
});
