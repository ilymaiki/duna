import { TestBed } from '@angular/core/testing';
import { ColorPicker } from './color-picker';

function render() {
  const fixture = TestBed.createComponent(ColorPicker);
  fixture.componentRef.setInput('value', 2);
  fixture.detectChanges();
  return fixture;
}

describe('ColorPicker', () => {
  it('renders the eight colors as a radio group with labels', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.querySelector('[role="radiogroup"]')).toBeTruthy();
    const labels = Array.from(el.querySelectorAll('input')).map((i) => i.getAttribute('aria-label'));
    expect(labels).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Color ${n}`));
  });

  it('checks the current value', () => {
    const el = render().nativeElement as HTMLElement;
    const checked = el.querySelectorAll('input:checked');
    expect(checked.length).toBe(1);
    expect(checked[0].getAttribute('aria-label')).toBe('Color 2');
  });

  it('emits the chosen color as a number', () => {
    const fixture = render();
    const emitted: number[] = [];
    fixture.componentInstance.valueChange.subscribe((v) => emitted.push(v));
    const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll('input');
    inputs[4].dispatchEvent(new Event('change'));
    expect(emitted).toEqual([5]);
  });
});
