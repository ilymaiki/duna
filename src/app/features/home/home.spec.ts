import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DataStore, type DataStatus } from '../../data/data-store';
import { createDefaultData } from '../../data/default-data';
import type { AppData } from '../../data/models';
import { Home } from './home';
import { monthKey } from './month-summary';

function render(status: DataStatus, data: AppData | null): HTMLElement {
  TestBed.configureTestingModule({
    providers: [{ provide: DataStore, useValue: { status: signal(status), data: signal(data) } }],
  });
  const fixture = TestBed.createComponent(Home);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('Home', () => {
  it('has no header icons nor fixed add button', () => {
    const el = render('ready', createDefaultData());
    expect(el.querySelector('header dn-icon')).toBeNull();
    expect(el.querySelector('a[aria-label="Añadir gasto"]')).toBeNull();
  });

  it('shows the total and no legend when nothing is spent', () => {
    const el = render('ready', createDefaultData());
    expect(el.textContent).toContain('Gastado este mes');
    expect(el.querySelector('.home__legend')).toBeNull();
    expect(el.querySelectorAll('.home__segment').length).toBe(0);
  });

  it('shows one legend item and segment per category with spending', () => {
    const data = createDefaultData();
    const today = `${monthKey(new Date())}-01`;
    data.expenses = [
      { id: 'e1', categoryId: 'groceries', title: 'Compra', amountCents: 3000, date: today },
      { id: 'e2', categoryId: 'transport', title: 'Metro', amountCents: 1000, date: today },
    ];
    const el = render('ready', data);
    const legend = Array.from(el.querySelectorAll('.home__legend-item')).map((item) =>
      item.textContent?.trim(),
    );
    expect(legend).toEqual(['Supermercado', 'Transporte']);
    expect(el.querySelectorAll('.home__segment').length).toBe(2);
  });

  it('shows an error message and no total when the data cannot be read', () => {
    const el = render('error', null);
    expect(el.textContent).toContain('No se han podido leer los datos');
    expect(el.textContent).not.toContain('Gastado este mes');
    expect(el.querySelector('.home__greeting')).toBeNull();
  });

  it('asks for a limit instead of showing what is left when there are no limits', () => {
    const el = render('ready', createDefaultData());
    expect(el.textContent).not.toContain('Te queda');
    expect(el.textContent).toContain('Pon un límite a una categoría');
  });

  it('shows what is left of the limits next to the spending', () => {
    const data = createDefaultData();
    const month = monthKey(new Date());
    data.expenses = [{ id: 'e1', categoryId: 'groceries', title: 'Compra', amountCents: 4530, date: `${month}-01` }];
    data.limits = [{ categoryId: 'groceries', month, amountCents: 20000 }];
    const el = render('ready', data);
    expect(el.textContent).toContain('Te queda');
    expect(el.querySelector('.home__remaining')?.textContent).toMatch(/154,70\s€/);
    expect(el.textContent).toMatch(/de 200,00\s€ de límites/);
    expect(el.querySelector('.home__stat--over')).toBeNull();
  });

  it('says how much the limits were exceeded by', () => {
    const data = createDefaultData();
    const month = monthKey(new Date());
    data.expenses = [{ id: 'e1', categoryId: 'leisure', title: 'Cena', amountCents: 6200, date: `${month}-01` }];
    data.limits = [{ categoryId: 'leisure', month, amountCents: 5000 }];
    const el = render('ready', data);
    expect(el.textContent).toContain('Te has pasado');
    expect(el.querySelector('.home__remaining')?.textContent).toMatch(/12,00\s€/);
    expect(el.querySelector('.home__stat--over')).toBeTruthy();
  });

  it('greets the user by name above the summary', () => {
    const data = createDefaultData();
    data.settings.name = 'Ana';
    const el = render('ready', data);
    const greeting = el.querySelector('.home__greeting');
    expect(greeting?.textContent).toBeTruthy();
    expect(greeting?.nextElementSibling?.classList.contains('home__hero')).toBe(true);
  });
});
