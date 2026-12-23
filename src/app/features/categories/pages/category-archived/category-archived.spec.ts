import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { createDefaultData } from '../../../../data/storage/default-data';
import type { AppData } from '../../../../data/models';
import { CategoryArchived } from './category-archived';

function render(archive: string[]) {
  const initial = createDefaultData();
  initial.categories.forEach((c) => {
    c.archived = archive.includes(c.id);
  });
  const store = { status: signal('ready'), data: signal<AppData | null>(initial) };
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: DataStore, useValue: store }],
  });
  const fixture = TestBed.createComponent(CategoryArchived);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('CategoryArchived', () => {
  it('lists only archived categories', () => {
    const el = render(['housing']);
    expect(el.querySelector('h1')?.textContent).toContain('Archivadas');
    expect(el.querySelectorAll('li').length).toBe(1);
    expect(el.querySelector('a[href="/categories/housing"]')).not.toBeNull();
  });

  it('shows the empty message', () => {
    expect(render([]).textContent).toContain('No hay categorías archivadas');
  });
});
