import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { GoBack } from './go-back';

function setup(previous: boolean) {
  const location = { back: vi.fn() };
  const router = {
    lastSuccessfulNavigation: () => (previous ? { previousNavigation: {} } : null),
    navigateByUrl: vi.fn(async () => true),
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: Location, useValue: location },
      { provide: Router, useValue: router },
    ],
  });
  return { goBack: TestBed.inject(GoBack), location, router };
}

describe('GoBack', () => {
  it('goes back in the history when there is a previous navigation', () => {
    const { goBack, location, router } = setup(true);
    goBack.go();
    expect(location.back).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('goes to /categories when there is no previous navigation', () => {
    const { goBack, location, router } = setup(false);
    goBack.go();
    expect(location.back).not.toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/categories');
  });

  it('goes to the given fallback when there is no previous navigation', () => {
    const { goBack, router } = setup(false);
    goBack.go('/categories/abc');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/categories/abc');
  });
});
