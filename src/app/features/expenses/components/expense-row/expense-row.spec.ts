import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import type { Category, Expense } from '../../../../data/models';
import { createDefaultData } from '../../../../data/storage/default-data';
import { ExpenseRow } from './expense-row';

const category: Category = {
  id: 'housing',
  name: 'Hogar',
  description: '',
  predefined: false,
  archived: false,
  icon: 'other',
  color: 3,
};

const expense: Expense = {
  id: 'e1',
  categoryId: 'housing',
  title: 'Luz',
  date: '2026-12-09',
  amountCents: 3050,
};

function render(inputs: Record<string, unknown> = {}): HTMLElement {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: DataStore, useValue: { data: signal(createDefaultData()) } },
    ],
  });
  const fixture = TestBed.createComponent(ExpenseRow);
  fixture.componentRef.setInput('expense', expense);
  fixture.componentRef.setInput('category', category);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('ExpenseRow', () => {
  it('links to the expense with title, amount and date in the aria-label', () => {
    const link = render().querySelector('a')!;
    expect(link.getAttribute('href')).toBe('/expenses/e1');
    expect(link.getAttribute('aria-label')).toMatch(/^Luz, 30,50\s€, 9 de diciembre$/);
  });

  it('shows the category name only with showCategory', () => {
    expect(render().textContent).not.toContain('Hogar');
    TestBed.resetTestingModule();
    expect(render({ showCategory: true }).textContent).toContain('Hogar');
  });

  it('shows the date label when given', () => {
    expect(render({ dateLabel: 'lun 9 dic' }).textContent).toContain('lun 9 dic');
  });
});
