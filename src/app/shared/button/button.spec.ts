import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `<button dnButton [variant]="'icon'">x</button>
    <button dnButton>y</button>
    <button dnButton variant="text">z</button>`,
})
class Host {}

describe('Button', () => {
  it('applies the variant class, primary by default', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [icon, primary, text] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    );
    expect(icon.classList.contains('button--icon')).toBe(true);
    expect(primary.classList.contains('button--primary')).toBe(true);
    expect(primary.classList.contains('button')).toBe(true);
    expect(text.classList.contains('button')).toBe(true);
    expect(text.classList.contains('button--text')).toBe(true);
    expect(text.classList.contains('button--primary')).toBe(false);
  });
});
