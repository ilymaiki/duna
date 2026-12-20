import { TestBed } from '@angular/core/testing';
import { Icon } from './icon';
import { CATEGORY_ICONS, ICONS } from './icons';

describe('Icon', () => {
  it('renders the svg content of the icon', () => {
    const fixture = TestBed.createComponent(Icon);
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg!.querySelectorAll('path').length).toBe(2);
  });

  it('has the twenty-five expected icons', () => {
    expect(Object.keys(ICONS).sort()).toEqual([
      'add',
      'back',
      'calendar',
      'categories',
      'check',
      'close',
      'clothes',
      'delete',
      'edit',
      'education',
      'food',
      'github',
      'grip',
      'health',
      'home',
      'leisure',
      'logo',
      'other',
      'search',
      'settings',
      'shopping',
      'transport',
      'travel',
      'warning',
      'x',
    ]);
  });

  it('lists the ten category icons, all drawn', () => {
    expect(CATEGORY_ICONS).toEqual([
      'home',
      'food',
      'transport',
      'leisure',
      'health',
      'shopping',
      'clothes',
      'education',
      'travel',
      'other',
    ]);
    for (const name of CATEGORY_ICONS) {
      expect(Object.hasOwn(ICONS, name)).toBe(true);
    }
  });
});
