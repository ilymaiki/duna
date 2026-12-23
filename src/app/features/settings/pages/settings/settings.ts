import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DataStore } from '../../../../data/data-store';
import {
  MAX_MONTH_START_DAY,
  type Currency,
  type MoneyFormat,
  type Theme,
} from '../../../../data/models';
import { Button } from '../../../../shared/button/button';
import { Dialog } from '../../../../shared/dialog/dialog';
import { Field } from '../../../../shared/field/field';
import { Icon } from '../../../../shared/icon/icon';
import { ReduceMotion } from '../../../../shared/reduce-motion/reduce-motion';
import { Select } from '../../../../shared/select/select';
import { Switch } from '../../../../shared/switch/switch';
import { AuthorLinks, type AuthorLink } from '../../components/author-links/author-links';
import { EraseDataDialog } from '../../components/erase-data-dialog/erase-data-dialog';
import { ProfileName } from '../../components/profile-name/profile-name';
import {
  buildMoneyFormatOptions,
  buildMonthStartOptions,
  buildSelectTexts,
  CURRENCY_OPTIONS,
  MONTH_START_OTHER,
  parseMonthStartDay,
  THEME_OPTIONS,
} from './settings-options';

const REPOSITORY_URL = 'https://github.com/ilymaiki/duna';

const CREDIT_LINKS: readonly AuthorLink[] = [
  { icon: 'logo', label: 'Código de DUNA en GitHub', href: 'https://github.com/ilymaiki/duna' },
  { icon: 'github', label: 'GitHub de ilymaiki', href: 'https://github.com/ilymaiki' },
  { icon: 'x', label: 'X (Twitter) de @ilymaiki', href: 'https://x.com/ilymaiki' },
];

@Component({
  imports: [AuthorLinks, Button, Dialog, EraseDataDialog, Field, Icon, ProfileName, Select, Switch],
  templateUrl: './settings.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page' },
})
export class Settings {
  protected readonly store = inject(DataStore);

  protected readonly creditLinks = CREDIT_LINKS;
  protected readonly repositoryUrl = REPOSITORY_URL;

  protected readonly selectTexts = computed<readonly string[]>(() =>
    buildSelectTexts(this.moneyFormatOptions()),
  );
  protected readonly currencyOptions = CURRENCY_OPTIONS;
  protected readonly currency = computed(() => this.store.data()?.settings.currency ?? 'EUR');
  protected readonly currencyFailed = signal(false);

  protected async onCurrencyChange(value: string): Promise<void> {
    try {
      await this.store.setCurrency(value as Currency);
      this.currencyFailed.set(false);
    } catch {
      this.currencyFailed.set(true);
    }
  }

  protected readonly moneyFormatOptions = computed(() => buildMoneyFormatOptions(this.currency()));
  protected readonly moneyFormat = computed(
    () => this.store.data()?.settings.moneyFormat ?? 'comma',
  );
  protected readonly moneyFormatFailed = signal(false);

  protected async onMoneyFormatChange(value: string): Promise<void> {
    try {
      await this.store.setMoneyFormat(value as MoneyFormat);
      this.moneyFormatFailed.set(false);
    } catch {
      this.moneyFormatFailed.set(true);
    }
  }

  protected readonly maxMonthStartDay = MAX_MONTH_START_DAY;
  private readonly savedMonthStartDay = computed(
    () => this.store.data()?.settings.monthStartDay ?? 1,
  );
  protected readonly monthStartOptions = computed(() =>
    buildMonthStartOptions(this.savedMonthStartDay()),
  );
  protected readonly monthStartSelected = computed(() => String(this.savedMonthStartDay()));
  protected readonly monthStartFailed = signal(false);

  protected readonly dayOpen = signal(false);
  protected readonly dayText = signal('');
  protected readonly dayFailed = signal(false);
  protected readonly dayValue = computed(() => parseMonthStartDay(this.dayText()));

  protected async onMonthStartChange(value: string): Promise<void> {
    if (value === MONTH_START_OTHER) {
      this.dayText.set(String(this.savedMonthStartDay()));
      this.dayFailed.set(false);
      this.dayOpen.set(true);
      return;
    }
    await this.saveMonthStart(Number(value));
  }

  protected onDayInput(event: Event): void {
    this.dayText.set((event.target as HTMLInputElement).value);
    this.dayFailed.set(false);
  }

  protected readonly licenseOpen = signal(false);

  protected openLicense(): void {
    this.licenseOpen.set(true);
  }

  protected closeLicense(): void {
    this.licenseOpen.set(false);
  }

  protected closeDay(): void {
    this.dayOpen.set(false);
  }

  protected async confirmDay(event: Event): Promise<void> {
    event.preventDefault();
    const day = this.dayValue();
    if (day === null) {
      return;
    }
    try {
      await this.store.setMonthStartDay(day);
      this.dayOpen.set(false);
    } catch {
      this.dayFailed.set(true);
    }
  }

  private async saveMonthStart(day: number): Promise<void> {
    try {
      await this.store.setMonthStartDay(day);
      this.monthStartFailed.set(false);
    } catch {
      this.monthStartFailed.set(true);
    }
  }

  protected readonly themeOptions = THEME_OPTIONS;
  protected readonly theme = computed(() => this.store.data()?.settings.theme ?? 'dark');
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

  protected readonly eraseOpen = signal(false);
  protected readonly expensesErased = signal(false);

  protected openErase(): void {
    this.expensesErased.set(false);
    this.eraseOpen.set(true);
  }

  protected closeErase(): void {
    this.eraseOpen.set(false);
  }
}
