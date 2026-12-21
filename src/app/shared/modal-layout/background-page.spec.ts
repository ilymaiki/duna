import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BackgroundPage } from './background-page';

@Component({ template: '' })
class Page {}

@Component({ template: '' })
class Other {}

@Component({ template: '' })
class Modal {}

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', pathMatch: 'full', component: Page },
        { path: 'categories', component: Other },
        { path: 'categories/:id', component: Modal },
      ]),
    ],
  });
  return { router: TestBed.inject(Router), background: TestBed.inject(BackgroundPage) };
}

describe('BackgroundPage', () => {
  it('has no page before any navigation', () => {
    const { background } = setup();
    expect(background.current()).toBeNull();
  });

  it('remembers the last page that is not a dialog', async () => {
    const { router, background } = setup();
    await router.navigateByUrl('/');
    expect(background.current()).toBe(Page);
    await router.navigateByUrl('/categories');
    expect(background.current()).toBe(Other);
  });

  it('keeps the query of the page underneath while a dialog route is open', async () => {
    const { router, background } = setup();
    expect(background.queryParamMap().keys).toEqual([]);
    await router.navigateByUrl('/categories?view=days&category=x');
    await router.navigateByUrl('/categories/abc');
    expect(background.queryParamMap().get('category')).toBe('x');
    expect(background.queryParamMap().get('view')).toBe('days');
  });

  it('keeps the page underneath while a dialog route is open', async () => {
    const { router, background } = setup();
    await router.navigateByUrl('/');
    await router.navigateByUrl('/categories/abc');
    expect(background.current()).toBe(Page);
  });
});
