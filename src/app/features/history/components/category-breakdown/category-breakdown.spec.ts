import { TestBed } from '@angular/core/testing';
import type { Category } from '../../../../data/models';
import type { BreakdownItem } from './breakdown';
import { CategoryBreakdown } from './category-breakdown';

function category(id: string, name: string, color: Category['color']): Category {
  return {
    id,
    name,
    description: '',
    predefined: false,
    archived: false,
    icon: 'food',
    color,
  };
}

const ITEMS: BreakdownItem[] = [
  {
    category: category('a', 'Comida', 1),
    totalCents: 3000,
    percent: 67,
    limitCents: 2000,
    limitPercent: 150,
    status: 'danger',
  },
  {
    category: category('b', 'Ocio', '#aabbcc'),
    totalCents: 1500,
    percent: 33,
    limitCents: null,
    limitPercent: null,
    status: null,
  },
];

function render(items: readonly BreakdownItem[] = ITEMS) {
  const fixture = TestBed.createComponent(CategoryBreakdown);
  fixture.componentRef.setInput('items', items);
  fixture.componentRef.setInput('currency', 'EUR');
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return { el, rows: Array.from(el.querySelectorAll<HTMLElement>('.category-breakdown__row')) };
}

describe('CategoryBreakdown', () => {
  it('renders a row per item with icon, name, total and share', () => {
    const { rows } = render();
    expect(rows.length).toBe(2);
    expect(rows[0].querySelector('dn-icon')).not.toBeNull();
    expect(rows[0].querySelector('.category-breakdown__name')?.textContent).toBe('Comida');
    expect(rows[0].querySelector('.category-breakdown__total')?.textContent).toContain('30,00');
    expect(rows[0].querySelector('.category-breakdown__percent')?.textContent).toContain('67 %');
  });

  it('shows the limit, its percent and the bar only when there is a limit', () => {
    const { rows } = render();
    expect(rows[0].querySelector('.category-breakdown__limit')?.textContent).toContain(
      '150 % de 20,00',
    );
    expect(rows[0].querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe(
      '100',
    );
    expect(rows[1].querySelector('.category-breakdown__limit')).toBeNull();
    expect(rows[1].querySelector('[role="progressbar"]')).toBeNull();
  });

  it('applies the status modifier', () => {
    const items: BreakdownItem[] = [
      { ...ITEMS[0], status: 'warning', limitPercent: 85 },
      { ...ITEMS[0], status: 'success', limitPercent: 10 },
      ITEMS[0],
    ];
    const { rows } = render(items);
    expect(rows[0].classList.contains('category-breakdown__row--warning')).toBe(true);
    expect(rows[1].className).not.toContain('--warning');
    expect(rows[1].className).not.toContain('--danger');
    expect(rows[2].classList.contains('category-breakdown__row--danger')).toBe(true);
  });

  it('colors each row with its category color', () => {
    const { rows } = render();
    expect(
      rows[0]
        .querySelector<HTMLElement>('.c-icon-badge')!
        .style.getPropertyValue('--icon-badge-color'),
    ).toContain('--dn-sys-color-category-1');
    expect(
      rows[1]
        .querySelector<HTMLElement>('.c-icon-badge')!
        .style.getPropertyValue('--icon-badge-color'),
    ).toBe('#aabbcc');
  });

  it('has no links', () => {
    const { el } = render();
    expect(el.querySelector('a, button')).toBeNull();
  });
});
