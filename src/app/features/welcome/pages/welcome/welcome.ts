import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { MAX_PERSON_NAME_LENGTH, normalizeOptionalName } from '../../../../data/values/text/name';
import { Button } from '../../../../shared/button/button';
import { Field } from '../../../../shared/field/field';
import { FirstGreeting } from '../../../../shared/first-greeting/first-greeting';
import { Icon } from '../../../../shared/icon/icon';

@Component({
  imports: [Button, Field, Icon],
  templateUrl: './welcome.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page l-page--center' },
})
export class Welcome {
  private readonly store = inject(DataStore);
  private readonly router = inject(Router);
  private readonly firstGreeting = inject(FirstGreeting);

  protected readonly maxLength = MAX_PERSON_NAME_LENGTH;
  protected readonly name = signal('');
  protected readonly saving = signal(false);
  protected readonly failed = signal(false);
  protected readonly valid = computed(() => normalizeOptionalName(this.name()) !== null);

  protected onInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.failed.set(false);
  }

  protected async start(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.valid()) {
      return;
    }
    await this.complete(this.name());
  }

  protected async skip(): Promise<void> {
    await this.complete('');
  }

  private async complete(name: string): Promise<void> {
    if (this.saving()) {
      return;
    }
    this.failed.set(false);
    this.saving.set(true);
    try {
      if (await this.store.completeWelcome(name)) {
        this.firstGreeting.mark();
        await this.router.navigateByUrl('/', { replaceUrl: true });
      }
    } catch {
      this.failed.set(true);
    } finally {
      this.saving.set(false);
    }
  }
}
