import { Location } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class GoBack {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  go(fallback = '/categories'): void {
    if (this.router.lastSuccessfulNavigation()?.previousNavigation) {
      this.location.back();
    } else {
      void this.router.navigateByUrl(fallback);
    }
  }
}
