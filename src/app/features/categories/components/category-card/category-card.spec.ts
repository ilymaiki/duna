import { TestBed } from '@angular/core/testing';
import type { CategorySummary } from '../../../../data/categories/month-summary';
import { CategoryCard } from './category-card';

const base: CategorySummary = {
  id: 'food',
  name: 'Comida',
  icon: 'food',
  color: 2,
  spentCents: 9000,
  limitCents: 10000,
  remainingCents: 1000,
  percent: 90,
  status: 'warning',
};

function render(category: CategorySummary): HTMLElement {
  const fixture = TestBed.createComponent(CategoryCard);
  fixture.componentRef.setInput('category', category);
  fixture.componentRef.setInput('currency', 'EUR');
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('CategoryCard', () => {
  it('shows the warning text, percent and bar when there is a limit', () => {
    const el = render(base);
    expect(el.textContent).toContain('Cerca del límite');
    expect(el.textContent).toContain('90 %');
    expect(el.querySelector('[role="progressbar"]')).toBeTruthy();
  });

  it('shows what is left next to the limit', () => {
    const el = render(base);
    expect(el.querySelector('.category-card__remaining')?.textContent?.trim()).toMatch(
      /^Quedan 10,00\s€$/,
    );
    expect(el.textContent).toMatch(/90 % de 100,00\s€/);
  });

  it('says how much the limit was exceeded by, in the danger style', () => {
    const el = render({
      ...base,
      spentCents: 11200,
      remainingCents: -1200,
      percent: 112,
      status: 'danger',
    });
    const remaining = el.querySelector('.category-card__remaining');
    expect(remaining?.textContent?.trim()).toMatch(/^Excedido 12,00\s€$/);
    expect(remaining?.classList.contains('category-card__remaining--over')).toBe(true);
  });

  it('shows no bar nor percent without a limit', () => {
    const el = render({
      ...base,
      limitCents: null,
      remainingCents: null,
      percent: null,
      status: null,
    });
    expect(el.querySelector('[role="progressbar"]')).toBeNull();
    expect(el.textContent).not.toContain('%');
    expect(el.textContent).not.toContain('Quedan');
  });
});
