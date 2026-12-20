import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `<button dnButton [variant]="'icon'">x</button>
    <button dnButton>y</button>
    <button dnButton variant="text">z</button>
    <a dnButton variant="danger" href="/">w</a>`,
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

  it('applies the danger variant on a link', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a') as HTMLAnchorElement;
    expect(link.classList.contains('button')).toBe(true);
    expect(link.classList.contains('button--danger')).toBe(true);
    expect(link.classList.contains('button--primary')).toBe(false);
  });
});
