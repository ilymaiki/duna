import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DataStore } from '../../../data/data-store';
import { createDefaultData } from '../../../data/default-data';
import type { AppData } from '../../../data/models';
import { CategoryList } from './category-list';

interface RenderOptions {
  status?: string;
  archive?: string[];
  shortcuts?: string[];
  keepActive?: boolean;
}

function render(options: RenderOptions = {}) {
  const initial = createDefaultData();
  const archive = options.archive ?? [];
  initial.categories.forEach((c) => {
    c.archived = options.keepActive === false ? true : archive.includes(c.id);
  });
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
  return { el: fixture.nativeElement as HTMLElement, total: initial.categories.length };
}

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
    expect(el.textContent).toContain('Activas');
    expect(el.textContent).not.toContain('Archivadas');
  });

  it('lists archived categories in their own section', () => {
    const { el, total } = render({ archive: ['housing'] });
    expect(el.textContent).toContain('Archivadas');
    const sections = el.querySelectorAll('section');
    expect(sections[1].querySelectorAll('li').length).toBe(1);
    expect(sections[0].querySelectorAll('li').length).toBe(total - 1);
  });

  it('shows the shortcut label only on shortcut rows', () => {
    const { el } = render({ shortcuts: ['housing'] });
    const labels = el.querySelectorAll('.category-list__tag');
    expect(labels.length).toBe(1);
    expect(labels[0].textContent).toContain('Acceso directo');
    expect(el.querySelector('a[href="/categories/housing"]')?.textContent).toContain('Acceso directo');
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
    expect(el.querySelector('.category-list__error')).toBeNull();
  });
});
