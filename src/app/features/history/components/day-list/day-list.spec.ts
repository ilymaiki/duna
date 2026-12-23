import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import type { Category, Expense } from '../../../../data/models';
import { createDefaultData } from '../../../../data/storage/default-data';
import { groupExpensesByDay } from '../../logic/day-groups';
import { DayList } from './day-list';

type Callback = (entries: { isIntersecting: boolean }[]) => void;

class FakeObserver {
  static instances: FakeObserver[] = [];
  disconnected = false;
  constructor(readonly callback: Callback) {
    FakeObserver.instances.push(this);
  }
  observe(): void {}
  disconnect(): void {
    this.disconnected = true;
  }
  static active(): FakeObserver[] {
    return FakeObserver.instances.filter((observer) => !observer.disconnected);
  }
  static see(): void {
    FakeObserver.active().forEach((observer) => observer.callback([{ isIntersecting: true }]));
  }
}

const categories: Category[] = createDefaultData().categories;

function expense(id: string, date: string, categoryId = categories[0].id): Expense {
  return { id, categoryId, title: `Gasto ${id}`, amountCents: 1050, date };
}

function render(
  expenses: Expense[],
  options: { showMonths?: boolean; showCategory?: boolean; list?: Category[] } = {},
) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: { data: signal(createDefaultData()) } },
    ],
  });
  const fixture = TestBed.createComponent(DayList);
  const groups = signal(groupExpensesByDay(expenses, 1));
  fixture.componentRef.setInput('groups', groups());
  fixture.componentRef.setInput('categories', options.list ?? categories);
  fixture.componentRef.setInput('today', '2026-12-21');
  fixture.componentRef.setInput('showMonths', options.showMonths ?? true);
  fixture.componentRef.setInput('showCategory', options.showCategory ?? false);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, fixture };
}

function monthsOf(count: number): Expense[] {
  return Array.from({ length: count }, (_, index) =>
    expense(`e${index}`, `2026-${String(12 - index).padStart(2, '0')}-10`),
  );
}

function monthTitles(el: HTMLElement): string[] {
  return Array.from(el.querySelectorAll('.day-list__month-title')).map((n) => n.textContent ?? '');
}

describe('DayList', () => {
  beforeEach(() => {
    FakeObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows month separators, day headers and rows with totals', () => {
    const { el } = render([expense('a', '2026-12-21'), expense('b', '2026-12-21')]);
    expect(monthTitles(el)).toEqual(['Diciembre 2026']);
    expect(el.querySelector('.day-list__month .day-list__total')?.textContent).toContain('21');
    expect(el.querySelector('.day-list__day-title')?.textContent).toBe('Hoy');
    expect(el.querySelectorAll('dn-expense-row').length).toBe(2);
  });

  it('uses heading roles', () => {
    const { el } = render([expense('a', '2026-12-21')]);
    expect(el.querySelector('.day-list__month')?.getAttribute('aria-level')).toBe('2');
    expect(el.querySelector('.day-list__day')?.getAttribute('aria-level')).toBe('3');
  });

  it('omits month separators when showMonths is false', () => {
    const { el } = render([expense('a', '2026-12-21'), expense('b', '2026-11-05')], {
      showMonths: false,
    });
    expect(monthTitles(el)).toEqual([]);
    expect(el.querySelectorAll('.day-list__day').length).toBe(2);
    expect(el.querySelector('.day-list__day')?.getAttribute('aria-level')).toBe('2');
    expect(el.querySelector('.day-list__sentinel')).toBeNull();
  });

  it('shows the category name only with showCategory', () => {
    const name = categories[0].name;
    expect(render([expense('a', '2026-12-21')]).el.textContent).not.toContain(name);
    TestBed.resetTestingModule();
    const { el } = render([expense('a', '2026-12-21')], { showCategory: true });
    expect(el.querySelector('dn-expense-row')?.textContent).toContain(name);
  });

  it('omits rows whose category is not found', () => {
    const { el } = render([expense('a', '2026-12-21'), expense('b', '2026-12-21', 'ghost')]);
    expect(el.querySelectorAll('dn-expense-row').length).toBe(1);
  });

  it('starts with two months and a sentinel', () => {
    const { el } = render(monthsOf(5));
    expect(monthTitles(el).length).toBe(2);
    expect(el.querySelector('.day-list__sentinel')).not.toBeNull();
  });

  it('adds two more months when the sentinel is seen', () => {
    const { el, fixture } = render(monthsOf(5));
    FakeObserver.see();
    fixture.detectChanges();
    expect(monthTitles(el).length).toBe(4);
    FakeObserver.see();
    fixture.detectChanges();
    expect(monthTitles(el).length).toBe(5);
    expect(el.querySelector('.day-list__sentinel')).toBeNull();
  });

  it('has no sentinel with two months or fewer', () => {
    const { el } = render(monthsOf(2));
    expect(el.querySelector('.day-list__sentinel')).toBeNull();
    expect(FakeObserver.active().length).toBe(0);
  });

  it('starts again with two months when the groups change', () => {
    const { el, fixture } = render(monthsOf(6));
    FakeObserver.see();
    fixture.detectChanges();
    expect(monthTitles(el).length).toBe(4);
    fixture.componentRef.setInput('groups', groupExpensesByDay(monthsOf(6), 1));
    fixture.detectChanges();
    expect(monthTitles(el).length).toBe(2);
  });
});
