import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DatePicker } from './date-picker';

const proto = HTMLDialogElement.prototype;
const original = { showModal: proto.showModal, close: proto.close };

beforeEach(() => {
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

afterEach(() => {
  proto.showModal = original.showModal;
  proto.close = original.close;
});

function render(value: string, max: string) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<DatePicker> = TestBed.createComponent(DatePicker);
  fixture.componentRef.setInput('open', true);
  fixture.componentRef.setInput('value', value);
  fixture.componentRef.setInput('max', max);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const days = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.date-picker__day'));
  const month = () => el.querySelector('.date-picker__month')!.textContent?.trim();
  const button = (label: string) =>
    el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  const click = (target: HTMLElement) => {
    target.click();
    fixture.detectChanges();
  };
  return { el, fixture, days, month, button, click };
}

describe('DatePicker', () => {
  it('shows the month of the value with Monday first', () => {
    const { el, days, month } = render('2026-12-10', '2026-12-20');
    expect(month()).toBe('diciembre 2026');
    expect(
      Array.from(el.querySelectorAll('.date-picker__weekday')).map((w) => w.textContent?.trim()),
    ).toEqual(['L', 'M', 'X', 'J', 'V', 'S', 'D']);
    expect(el.querySelectorAll('.date-picker__blank').length).toBe(1);
    expect(days().length).toBe(31);
  });

  it('highlights the selected day and disables days after max', () => {
    const { days } = render('2026-12-10', '2026-12-20');
    const selected = days().filter((d) => d.getAttribute('aria-pressed') === 'true');
    expect(selected.map((d) => d.textContent?.trim())).toEqual(['10']);
    expect(days()[19].disabled).toBe(false);
    expect(days()[20].disabled).toBe(true);
  });

  it('cannot go to a future month and can go back across a year', () => {
    const { button, click, month } = render('2026-01-10', '2026-01-20');
    expect(button('Mes siguiente').disabled).toBe(true);
    click(button('Mes anterior'));
    expect(month()).toBe('diciembre 2025');
    expect(button('Mes siguiente').disabled).toBe(false);
    click(button('Mes siguiente'));
    expect(month()).toBe('enero 2026');
  });

  it('emits the chosen day', () => {
    const { fixture, days, click } = render('2026-12-10', '2026-12-20');
    const chosen = vi.fn();
    fixture.componentInstance.chosen.subscribe(chosen);
    click(days()[4]);
    expect(chosen).toHaveBeenCalledWith('2026-12-05');
  });

  it('does not emit a disabled day', () => {
    const { fixture, days, click } = render('2026-12-10', '2026-12-20');
    const chosen = vi.fn();
    fixture.componentInstance.chosen.subscribe(chosen);
    click(days()[25]);
    expect(chosen).not.toHaveBeenCalled();
  });

  it('emits closed from the close button', () => {
    const { fixture, button, click } = render('2026-12-10', '2026-12-20');
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    click(button('Cerrar'));
    expect(closed).toHaveBeenCalled();
  });
});
