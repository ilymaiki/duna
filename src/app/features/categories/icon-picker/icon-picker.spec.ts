import { TestBed } from '@angular/core/testing';
import { IconPicker } from './icon-picker';

function render(value: string = 'food') {
  const fixture = TestBed.createComponent(IconPicker);
  fixture.componentRef.setInput('value', value);
  fixture.componentRef.setInput('color', 3);
  fixture.detectChanges();
  return fixture;
}

describe('IconPicker', () => {
  it('renders the twelve icons as a radio group with Spanish labels', () => {
    const el = render().nativeElement as HTMLElement;
    expect(el.querySelector('[role="radiogroup"]')).toBeTruthy();
    const labels = Array.from(el.querySelectorAll('input')).map((i) =>
      i.getAttribute('aria-label'),
    );
    expect(labels).toEqual([
      'Hogar',
      'Comida',
      'Transporte',
      'Ocio',
      'Salud',
      'Compras',
      'Ropa',
      'Educación',
      'Viajes',
      'Regalos',
      'Mascotas',
      'Otros',
    ]);
  });

  it('checks the current value and paints icons in the current color', () => {
    const el = render().nativeElement as HTMLElement;
    const checked = el.querySelectorAll<HTMLInputElement>('input:checked');
    expect(checked.length).toBe(1);
    expect(checked[0].getAttribute('aria-label')).toBe('Comida');
    expect(
      el.querySelector<HTMLElement>('.icon-picker')!.style.getPropertyValue('--icon-picker-color'),
    ).toBe('var(--dn-sys-color-category-3)');
  });

  it('emits the chosen icon', () => {
    const fixture = render();
    const emitted: string[] = [];
    fixture.componentInstance.valueChange.subscribe((v) => emitted.push(v));
    const inputs = (fixture.nativeElement as HTMLElement).querySelectorAll('input');
    inputs[0].dispatchEvent(new Event('change'));
    expect(emitted).toEqual(['home']);
  });
});
