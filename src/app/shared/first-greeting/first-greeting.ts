import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FirstGreeting {
  private pending = false;

  mark(): void {
    this.pending = true;
  }

  take(): boolean {
    const pending = this.pending;
    this.pending = false;
    return pending;
  }
}
