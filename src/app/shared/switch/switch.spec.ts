import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Switch } from './switch';

@Component({
  imports: [Switch],
  template: `<input dnSwitch type="checkbox" />`,
})
class Host {}

describe('Switch', () => {
  it('adds the switch class and role to the input', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(input.classList.contains('switch')).toBe(true);
    expect(input.getAttribute('role')).toBe('switch');
  });
});
