import { TestBed } from '@angular/core/testing';
import type { Bar } from '../bars';
import { BarChart } from './bar-chart';

const BARS: Bar[] = [
  {
    key: '2026-12-14',
    label: 'L',
    ariaLabel: 'lun 14 dic: 30,00 €',
    totalCents: 3000,
    segments: [
      { categoryId: 'a', color: 'var(--c-a)', cents: 2000 },
      { categoryId: 'b', color: 'var(--c-b)', cents: 1000 },
    ],
  },
  {
    key: '2026-12-15',
    label: 'M',
    ariaLabel: 'mar 15 dic: 15,00 €',
    totalCents: 1500,
    segments: [{ categoryId: 'a', color: 'var(--c-a)', cents: 1500 }],
  },
  {
    key: '2026-12-16',
    label: '',
    ariaLabel: 'mié 16 dic: 0,00 €',
    totalCents: 0,
    segments: [],
  },
];

function render(selectedKey: string | null = null, bars: readonly Bar[] = BARS) {
  const fixture = TestBed.createComponent(BarChart);
  fixture.componentRef.setInput('bars', bars);
  fixture.componentRef.setInput('selectedKey', selectedKey);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    el,
    buttons: Array.from(el.querySelectorAll<HTMLButtonElement>('button')),
  };
}

describe('BarChart', () => {
  it('renders one button per bar with its aria-label', () => {
    const { buttons } = render();
    expect(buttons.length).toBe(3);
    expect(buttons.every((button) => button.type === 'button')).toBe(true);
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(
      BARS.map((bar) => bar.ariaLabel),
    );
  });

  it('shows the labels, possibly empty', () => {
    const { el } = render();
    const labels = Array.from(el.querySelectorAll('.bar-chart__label')).map((label) =>
      label.textContent?.trim(),
    );
    expect(labels).toEqual(['L', 'M', '']);
  });

  it('marks only the selected bar as pressed', () => {
    const { buttons } = render('2026-12-15');
    expect(buttons.map((button) => button.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ]);
  });

  it('sizes bars relative to the highest one', () => {
    const { el } = render();
    const heights = Array.from(el.querySelectorAll<HTMLElement>('.bar-chart__bar')).map(
      (bar) => bar.style.blockSize,
    );
    expect(heights).toEqual(['100%', '50%', '0%']);
  });

  it('stacks segments in proportion to their cents', () => {
    const { el } = render();
    const first = el.querySelectorAll<HTMLElement>('.bar-chart__bar')[0];
    const segments = Array.from(first.querySelectorAll<HTMLElement>('.bar-chart__segment'));
    expect(segments.map((segment) => segment.style.flexGrow)).toEqual(['2000', '1000']);
    expect(segments.map((segment) => segment.style.background)).toEqual([
      'var(--c-a)',
      'var(--c-b)',
    ]);
  });

  it('flags empty bars with the neutral modifier', () => {
    const { el } = render();
    const bars = Array.from(el.querySelectorAll('.bar-chart__bar'));
    expect(bars.map((bar) => bar.classList.contains('bar-chart__bar--empty'))).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('keeps every bar at zero height when the whole period is empty', () => {
    const { el } = render(null, [BARS[2]]);
    const bar = el.querySelector<HTMLElement>('.bar-chart__bar');
    expect(bar?.style.blockSize).toBe('0%');
    expect(bar?.classList.contains('bar-chart__bar--empty')).toBe(true);
  });

  it('emits the key of the pressed bar', () => {
    const { fixture, buttons } = render();
    const emitted: string[] = [];
    fixture.componentInstance.barSelected.subscribe((key) => emitted.push(key));
    buttons[0].click();
    buttons[2].click();
    expect(emitted).toEqual(['2026-12-14', '2026-12-16']);
  });
});
