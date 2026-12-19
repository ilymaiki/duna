import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App, frameFor } from './app';

describe('frameFor', () => {
  it('puts the welcome screen full screen and the rest in the tabs', () => {
    expect(frameFor('/welcome')).toBe('full');
    expect(frameFor('/welcome?x=1')).toBe('full');
    expect(frameFor('/')).toBe('tabs');
    expect(frameFor('/settings')).toBe('tabs');
    expect(frameFor('/welcomeback')).toBe('tabs');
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
