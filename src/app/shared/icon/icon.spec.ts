import { TestBed } from '@angular/core/testing';
import { Icon } from './icon';
import { ICONS } from './icons';

describe('Icon', () => {
  it('renders the svg content of the icon', () => {
    const fixture = TestBed.createComponent(Icon);
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg!.querySelectorAll('path').length).toBe(2);
  });

  it('has the fourteen expected icons', () => {
    expect(Object.keys(ICONS).sort()).toEqual([
      'add',
      'back',
      'calendar',
      'categories',
      'food',
      'github',
      'home',
      'leisure',
      'logo',
      'other',
      'settings',
      'transport',
      'warning',
      'x',
    ]);
  });
});
