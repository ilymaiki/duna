import { TestBed } from '@angular/core/testing';
import { ColorPicker } from './color-picker';

function render() {
  const fixture = TestBed.createComponent(ColorPicker);
  fixture.componentRef.setInput('value', 2);
  fixture.detectChanges();
  return fixture;
}

describe('ColorPicker', () => {
  it('renders the preset colors as a radio group with labels', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.querySelector('[role="radiogroup"]')).toBeTruthy();
    const labels = Array.from(el.querySelectorAll('input[type="radio"]')).map((i) =>
      i.getAttribute('aria-label'),
    );
    expect(labels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => `Color ${n}`));
    expect(el.querySelector('button[aria-label="Color personalizado"]')).toBeTruthy();
  });

  it('checks the current value', () => {
    const el = render().nativeElement as HTMLElement;
    const checked = el.querySelectorAll('input[type="radio"]:checked');
    expect(checked.length).toBe(1);
    expect(checked[0].getAttribute('aria-label')).toBe('Color 2');
  });

  it('emits the chosen color as a number', () => {
    const fixture = render();
    const emitted: (number | string)[] = [];
    fixture.componentInstance.valueChange.subscribe((v) => emitted.push(v));
    const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll('input');
    inputs[4].dispatchEvent(new Event('change'));
    expect(emitted).toEqual([5]);
  });

  it('opens the custom panel when pressing the custom button', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    const reveal = el.querySelector('.color-picker__reveal')!;
    expect(reveal.classList.contains('color-picker__reveal--open')).toBe(false);
    expect(reveal.hasAttribute('inert')).toBe(true);
    el.querySelector<HTMLButtonElement>('button[aria-label="Color personalizado"]')!.click();
    fixture.detectChanges();
    expect(reveal.classList.contains('color-picker__reveal--open')).toBe(true);
    expect(reveal.hasAttribute('inert')).toBe(false);
    expect(el.querySelector('.color-picker__area')).toBeTruthy();
    expect(el.querySelector('input[type="range"]')).toBeTruthy();
  });

  it('emits the default custom color when opening the panel', () => {
    const fixture = render();
    const emitted: (number | string)[] = [];
    fixture.componentInstance.valueChange.subscribe((v) => emitted.push(v));
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('button[aria-label="Color personalizado"]')!
      .click();
    expect(emitted.length).toBe(1);
    expect(emitted[0]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('emits a custom hex color when moving the hue', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('button[aria-label="Color personalizado"]')!.click();
    fixture.detectChanges();
    const emitted: (number | string)[] = [];
    fixture.componentInstance.valueChange.subscribe((v) => emitted.push(v));
    const hue = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    hue.value = '120';
    hue.dispatchEvent(new Event('input'));
    expect(emitted.length).toBe(1);
    expect(emitted[0]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('closes the panel when choosing a preset', () => {
    const fixture = render();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector<HTMLButtonElement>('button[aria-label="Color personalizado"]')!.click();
    fixture.detectChanges();
    el.querySelector<HTMLInputElement>('input[type="radio"]')!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(
      el.querySelector('.color-picker__reveal')!.classList.contains('color-picker__reveal--open'),
    ).toBe(false);
  });
});
