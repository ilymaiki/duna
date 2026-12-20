import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DataStore } from '../../data/data-store';
import type { Currency, Theme } from '../../data/models';
import { MAX_NAME_LENGTH, normalizeOptionalName } from '../../data/name';
import { Button } from '../../shared/button/button';
import { Field } from '../../shared/field/field';
import { Icon } from '../../shared/icon/icon';
import type { IconName } from '../../shared/icon/icons';
import { ReduceMotion } from '../../shared/reduce-motion/reduce-motion';
import { Select, type SelectOption } from '../../shared/select/select';
import { Switch } from '../../shared/switch/switch';

const CURRENCY_NAMES: Record<Currency, string> = {
  EUR: 'Euro (€)',
  GBP: 'Libra (£)',
  USD: 'Dólar ($)',
};

const THEME_OPTIONS: readonly SelectOption[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Sistema' },
];

type SaveState = 'idle' | 'saving' | 'saved' | 'failed';

interface CreditLink {
  readonly icon: IconName;
  readonly label: string;
  readonly href: string;
}

const CREDIT_LINKS: readonly CreditLink[] = [
  { icon: 'logo', label: 'Código de DUNA en GitHub', href: 'https://github.com/ilymaiki/duna' },
  { icon: 'github', label: 'GitHub de ilymaiki', href: 'https://github.com/ilymaiki' },
  { icon: 'x', label: 'X (Twitter) de @ilymaiki', href: 'https://x.com/ilymaiki' },
];

@Component({
  imports: [Button, Field, Icon, Select, Switch],
  styleUrl: './settings.scss',
  templateUrl: './settings.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  protected readonly store = inject(DataStore);

  protected readonly maxLength = MAX_NAME_LENGTH;
  private readonly savedName = computed(() => this.store.data()?.settings.name ?? '');
  private readonly draft = signal<string | null>(null);
  protected readonly name = computed(() => this.draft() ?? this.savedName());
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly canSave = computed(() => {
    const name = normalizeOptionalName(this.name());
    return name !== null && name !== this.savedName() && this.saveState() !== 'saving';
  });
  protected readonly currencyName = computed(
    () => CURRENCY_NAMES[this.store.data()?.settings.currency ?? 'EUR'],
  );

  protected readonly creditLinks = CREDIT_LINKS;

  protected readonly themeOptions = THEME_OPTIONS;
  protected readonly theme = computed(() => this.store.data()?.settings.theme ?? 'system');
  protected readonly themeFailed = signal(false);

  protected async onThemeChange(value: string): Promise<void> {
    try {
      await this.store.setTheme(value as Theme);
      this.themeFailed.set(false);
    } catch {
      this.themeFailed.set(true);
    }
  }

  protected readonly motion = inject(ReduceMotion);
  protected readonly reduceMotionFailed = signal(false);

  protected async onReduceMotionChange(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    try {
      await this.store.setReduceMotion(input.checked);
      this.reduceMotionFailed.set(false);
    } catch {
      this.reduceMotionFailed.set(true);
    }
    input.checked = this.motion.setting();
  }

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
