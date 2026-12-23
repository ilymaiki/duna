import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DataStore } from '../../../../data/data-store';
import { MAX_PERSON_NAME_LENGTH, normalizeOptionalName } from '../../../../data/values/text/name';
import { Button } from '../../../../shared/button/button';
import { Field } from '../../../../shared/field/field';
import { Icon } from '../../../../shared/icon/icon';

type SaveState = 'idle' | 'saving' | 'saved' | 'failed';

@Component({
  selector: 'dn-profile-name',
  imports: [Button, Field, Icon],
  styleUrl: './profile-name.scss',
  templateUrl: './profile-name.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileName {
  private readonly store = inject(DataStore);

  protected readonly maxLength = MAX_PERSON_NAME_LENGTH;
  private readonly savedName = computed(() => this.store.data()?.settings.name ?? '');
  private readonly draft = signal<string | null>(null);
  protected readonly name = computed(() => this.draft() ?? this.savedName());
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly canSave = computed(() => {
    const name = normalizeOptionalName(this.name());
    return name !== null && name !== this.savedName() && this.saveState() !== 'saving';
  });

  protected onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.saveState.set('idle');
  }

  protected async clearName(): Promise<void> {
    if (this.saveState() === 'saving') {
      return;
    }
    this.saveState.set('saving');
    try {
      await this.store.setName('');
      this.draft.set(null);
      this.saveState.set('saved');
    } catch {
      this.saveState.set('failed');
    }
  }

  protected async saveName(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.canSave()) {
      return;
    }
    this.saveState.set('saving');
    try {
      await this.store.setName(this.name());
      this.draft.set(null);
      this.saveState.set('saved');
    } catch {
      this.saveState.set('failed');
    }
  }
}
