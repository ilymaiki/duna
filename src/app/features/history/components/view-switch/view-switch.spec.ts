import { TestBed } from '@angular/core/testing';
import type { HistoryView } from '../../logic/history-query';
import { ViewSwitch } from './view-switch';

function render(view: HistoryView) {
  const fixture = TestBed.createComponent(ViewSwitch);
  fixture.componentRef.setInput('view', view);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    el,
    options: Array.from(el.querySelectorAll<HTMLButtonElement>('[role="radio"]')),
  };
}

describe('ViewSwitch', () => {
  it('is a labelled radio group with the four views in order', () => {
    const { el, options } = render('days');
    expect(el.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe('Vista');
    expect(options.map((option) => option.textContent?.trim())).toEqual([
      'Días',
      'Semana',
      'Mes',
      'Año',
    ]);
  });

  it('checks only the current view', () => {
    const { options } = render('month');
    expect(options.map((option) => option.getAttribute('aria-checked'))).toEqual([
      'false',
      'false',
      'true',
      'false',
    ]);
  });

  it('moves the highlight to the current view', () => {
    const { fixture, el } = render('days');
    const group = el.querySelector<HTMLElement>('[role="radiogroup"]')!;
    expect(group.style.getPropertyValue('--view-switch-index')).toBe('0');
    fixture.componentRef.setInput('view', 'month');
    fixture.detectChanges();
    expect(group.style.getPropertyValue('--view-switch-index')).toBe('2');
  });

  it('emits the chosen view', () => {
    const { fixture, options } = render('days');
    const emitted: HistoryView[] = [];
    fixture.componentInstance.selected.subscribe((view) => emitted.push(view));
    options[1].click();
    options[3].click();
    expect(emitted).toEqual(['week', 'year']);
  });
});
