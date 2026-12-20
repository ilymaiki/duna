import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Select, type SelectOption } from './select';

const OPTIONS: readonly SelectOption[] = [
  { value: 'a', label: 'Alfa' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma larga', short: 'Gamma' },
];

@Component({
  imports: [Select],
  template: `
    <span id="lbl">Letra</span>
    <dn-select
      labelledby="lbl"
      [options]="options"
      [value]="value()"
      (changed)="changes.push($event)"
    />
    <button id="outside" type="button">fuera</button>
  `,
})
class Host {
  readonly options = OPTIONS;
  readonly value = signal('a');
  readonly changes: string[] = [];
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const trigger = () => el.querySelector<HTMLButtonElement>('.select__trigger')!;
  const menu = () => el.querySelector<HTMLElement>('[role="listbox"]');
  const options = () => Array.from(el.querySelectorAll<HTMLElement>('[role="option"]'));
  const press = (target: HTMLElement, key: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  return { fixture, el, trigger, menu, options, press, host: fixture.componentInstance };
}

describe('Select', () => {
  it('shows the selected label (or its short text) on a button that opens a listbox', () => {
    const { trigger, menu, host, fixture } = setup();
    expect(trigger().textContent?.trim()).toBe('Alfa');
    expect(trigger().getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(menu()).toBeNull();
    host.value.set('c');
    fixture.detectChanges();
    expect(trigger().textContent?.trim()).toBe('Gamma');
  });

  it('sizes the closed control to the longest text, including the extra texts', () => {
    const { el } = setup();
    const sizers = Array.from(el.querySelectorAll<HTMLElement>('.select__sizer')).map((e) =>
      e.getAttribute('data-text'),
    );
    expect(sizers).toEqual(['Alfa', 'Beta', 'Gamma']);
  });

  it('opens on click, lists every option with the full label and marks the selected one', () => {
    const { trigger, menu, options, fixture } = setup();
    trigger().click();
    fixture.detectChanges();
    expect(menu()).not.toBeNull();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(options().map((o) => o.textContent?.trim())).toEqual(['Alfa', 'Beta', 'Gamma larga']);
    expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
  });

  it('emits the chosen value and closes', () => {
    const { trigger, menu, options, fixture, host } = setup();
    trigger().click();
    fixture.detectChanges();
    options()[1].click();
    fixture.detectChanges();
    expect(host.changes).toEqual(['b']);
    expect(menu()).toBeNull();
  });

  it('does not emit when the current option is chosen again', () => {
    const { trigger, options, fixture, host } = setup();
    trigger().click();
    fixture.detectChanges();
    options()[0].click();
    expect(host.changes).toEqual([]);
  });

  it('closes on a click outside, and on a second click on the button', () => {
    const { trigger, menu, el, fixture } = setup();
    trigger().click();
    fixture.detectChanges();
    el.querySelector<HTMLElement>('#outside')!.click();
    fixture.detectChanges();
    expect(menu()).toBeNull();
    trigger().click();
    fixture.detectChanges();
    trigger().click();
    fixture.detectChanges();
    expect(menu()).toBeNull();
  });

  it('opens with the arrow keys, moves with them, picks with Enter and closes with Escape', async () => {
    const { trigger, menu, options, press, fixture, host } = setup();
    press(trigger(), 'ArrowDown');
    await fixture.whenStable();
    expect(menu()).not.toBeNull();
    expect(document.activeElement).toBe(options()[0]);
    press(options()[0], 'ArrowDown');
    expect(document.activeElement).toBe(options()[1]);
    press(options()[1], 'End');
    expect(document.activeElement).toBe(options()[2]);
    press(options()[2], 'ArrowUp');
    press(options()[1], 'Enter');
    expect(host.changes).toEqual(['b']);
    expect(menu()).toBeNull();

    press(trigger(), 'ArrowUp');
    await fixture.whenStable();
    press(options()[0], 'Escape');
    expect(menu()).toBeNull();
    expect(host.changes).toEqual(['b']);
  });
});
