import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DataStore, type DataStatus } from '../../data/data-store';
import { TabBar } from './tab-bar';

async function render(status: DataStatus): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: DataStore, useValue: { status: signal(status) } }],
  });
  await TestBed.inject(Router).navigateByUrl('/');
  const fixture = TestBed.createComponent(TabBar);
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('TabBar', () => {
  it('has the four tabs with their routes', async () => {
    const el = await render('ready');
    const tabs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a.tab-bar__tab'));
    expect(tabs.map((tab) => tab.getAttribute('href'))).toEqual([
      '/',
      '/categories',
      '/history',
      '/settings',
    ]);
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
      'Inicio',
      'Categorías',
      'Historial',
      'Ajustes',
    ]);
  });

  it('puts the add button in the middle, two tabs on each side', async () => {
    const el = await render('ready');
    const items = Array.from(el.querySelector('nav')!.children);
    expect(items.length).toBe(5);
    expect(items[2].classList.contains('tab-bar__slot')).toBe(true);
  });

  it('shows the add button when the data is ready', async () => {
    const el = await render('ready');
    const add = el.querySelector<HTMLAnchorElement>('a[aria-label="Añadir gasto"]');
    expect(add).toBeTruthy();
    expect(add?.getAttribute('href')).toBe('/expenses/new');
  });

  it('hides the add button while loading', async () => {
    const el = await render('loading');
    expect(el.querySelector('a[aria-label="Añadir gasto"]')).toBeNull();
    expect(el.querySelectorAll('a.tab-bar__tab').length).toBe(4);
  });

  it('hides the add button on error', async () => {
    const el = await render('error');
    expect(el.querySelector('a[aria-label="Añadir gasto"]')).toBeNull();
  });

  it('marks only Inicio as the current page at the root route', async () => {
    const el = await render('ready');
    const current = el.querySelectorAll('[aria-current="page"]');
    expect(current.length).toBe(1);
    expect(current[0].textContent?.trim()).toBe('Inicio');
  });
});
