import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App, backAction, frameFor, resolveBack } from './app';

describe('frameFor', () => {
  it('puts the welcome screen full screen and the rest in the tabs', () => {
    expect(frameFor('/welcome')).toBe('full');
    expect(frameFor('/welcome?x=1')).toBe('full');
    expect(frameFor('/')).toBe('tabs');
    expect(frameFor('/settings')).toBe('tabs');
    expect(frameFor('/welcomeback')).toBe('tabs');
  });
});

describe('backAction', () => {
  it('goes back inside a category screen', () => {
    expect(backAction('/categories/new')).toBe('back');
    expect(backAction('/categories/abc')).toBe('back');
    expect(backAction('/categories/abc/edit')).toBe('back');
    expect(backAction('/categories/abc?from=other#x')).toBe('back');
    expect(backAction('/categories/new?name=a/b')).toBe('back');
    expect(backAction('/categories/new#from=home')).toBe('back');
  });

  it('returns to home in edit mode from the form opened from home', () => {
    expect(backAction('/categories/new?from=home')).toBe('home-edit');
    expect(backAction('/categories/new?from=home&name=Gym')).toBe('home-edit');
    expect(backAction('/categories/new?name=Gym&from=home')).toBe('home-edit');
    expect(backAction('/categories/new?from=home#x')).toBe('home-edit');
  });

  it('goes home from the other tab screens', () => {
    expect(backAction('/categories')).toBe('home');
    expect(backAction('/categories?x=1')).toBe('home');
    expect(backAction('/categories/')).toBe('home');
    expect(backAction('/settings')).toBe('home');
    expect(backAction('/categoriesx/1')).toBe('home');
  });

  it('exits from home and the welcome screen', () => {
    expect(backAction('/')).toBe('exit');
    expect(backAction('/?x=1')).toBe('exit');
    expect(backAction('/welcome')).toBe('exit');
    expect(backAction('/welcome?x=1')).toBe('exit');
  });
});

describe('resolveBack', () => {
  it('closes the top dialog before any back action', () => {
    const closeTop = vi.fn(() => true);
    expect(resolveBack('/categories/abc', { closeTop })).toBe('dialog');
    expect(resolveBack('/', { closeTop })).toBe('dialog');
    expect(closeTop).toHaveBeenCalledTimes(2);
  });

  it('falls back to the back action without open dialogs', () => {
    const closeTop = vi.fn(() => false);
    expect(resolveBack('/categories/abc', { closeTop })).toBe('back');
    expect(resolveBack('/categories/new?from=home', { closeTop })).toBe('home-edit');
    expect(resolveBack('/settings', { closeTop })).toBe('home');
    expect(resolveBack('/', { closeTop })).toBe('exit');
  });
});

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the header, the router outlet and the tab bar', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('dn-app-header')).toBeTruthy();
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
    expect(compiled.querySelector('dn-tab-bar')).toBeTruthy();
  });
});
