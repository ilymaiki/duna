import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DataStore } from '../../data/data-store';
import {
  MAX_MONTH_START_DAY,
  type Currency,
  type MoneyFormat,
  type Theme,
} from '../../data/models';
import { currencySymbol, formatMoney } from '../../data/values/amount';
import { MAX_NAME_LENGTH, normalizeOptionalName } from '../../data/values/name';
import { Button } from '../../shared/button/button';
import { Dialog } from '../../shared/dialog/dialog';
import { Field } from '../../shared/field/field';
import { Icon } from '../../shared/icon/icon';
import type { IconName } from '../../shared/icon/icons';
import { ReduceMotion } from '../../shared/reduce-motion/reduce-motion';
import { Select, type SelectOption } from '../../shared/select/select';
import { Switch } from '../../shared/switch/switch';

const CURRENCY_NAMES: Record<Currency, string> = {
  EUR: 'Euro',
  USD: 'Dólar',
  GBP: 'Libra',
};

const CURRENCY_OPTIONS: readonly SelectOption[] = (Object.keys(CURRENCY_NAMES) as Currency[]).map(
  (currency) => ({
    value: currency,
    label: `${CURRENCY_NAMES[currency]} (${currencySymbol(currency)})`,
  }),
);

const THEME_OPTIONS: readonly SelectOption[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Sistema' },
];

const MONEY_FORMATS: readonly MoneyFormat[] = ['comma', 'plain', 'point'];

// The same amount in each format, in the chosen currency, so the options are their own example.
const MONEY_EXAMPLE_CENTS = 123456;

// The usual pay days; anything else goes through «Otro».
const MONTH_START_PRESETS: readonly number[] = [1, 5, 15, 25];
const MONTH_START_OTHER = 'other';

// The usual days, plus the saved one if it is none of them, plus «Otro…» to type any day.
function monthStartOptions(saved: number): SelectOption[] {
  const days = [...new Set([...MONTH_START_PRESETS, saved])].sort((a, b) => a - b);
  return [
    ...days.map((day) => ({ value: String(day), label: `Día ${day}` })),
    { value: MONTH_START_OTHER, label: 'Otro…' },
  ];
}

const SELECT_TEXTS: readonly string[] = [...CURRENCY_OPTIONS, ...THEME_OPTIONS].map(
  (option) => option.short ?? option.label,
);

export const ERASE_WORD = 'BORRAR';

export type EraseScope = 'expenses' | 'all';

export function isEraseConfirmed(text: string): boolean {
  return text.trim().toUpperCase() === ERASE_WORD;
}

interface EraseOption {
  readonly scope: EraseScope;
  readonly name: string;
  readonly description: string;
}

// From the softer to the harder one.
const ERASE_OPTIONS: readonly EraseOption[] = [
  {
    scope: 'expenses',
    name: 'Borrar gastos',
    description: 'Quita todos los gastos. Se quedan tus categorías, límites y ajustes.',
  },
  {
    scope: 'all',
    name: 'Borrar todo',
    description: 'Quita gastos, categorías, límites y ajustes. DUNA queda como nueva.',
  },
];

type SaveState = 'idle' | 'saving' | 'saved' | 'failed';

interface CreditLink {
  readonly icon: IconName;
  readonly label: string;
  readonly href: string;
}

const REPOSITORY_URL = 'https://github.com/ilymaiki/duna';

const CREDIT_LINKS: readonly CreditLink[] = [
  { icon: 'logo', label: 'Código de DUNA en GitHub', href: 'https://github.com/ilymaiki/duna' },
  { icon: 'github', label: 'GitHub de ilymaiki', href: 'https://github.com/ilymaiki' },
  { icon: 'x', label: 'X (Twitter) de @ilymaiki', href: 'https://x.com/ilymaiki' },
];

@Component({
  imports: [Button, Dialog, Field, Icon, Select, Switch],
  styleUrl: './settings.scss',
  templateUrl: './settings.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  protected readonly store = inject(DataStore);
  private readonly router = inject(Router);

  protected readonly maxLength = MAX_NAME_LENGTH;
  private readonly savedName = computed(() => this.store.data()?.settings.name ?? '');
  private readonly draft = signal<string | null>(null);
  protected readonly name = computed(() => this.draft() ?? this.savedName());
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly canSave = computed(() => {
    const name = normalizeOptionalName(this.name());
    return name !== null && name !== this.savedName() && this.saveState() !== 'saving';
  });
  protected readonly creditLinks = CREDIT_LINKS;
  protected readonly repositoryUrl = REPOSITORY_URL;

  // Every select fits the widest closed text, the amount examples included.
  protected readonly selectTexts = computed<readonly string[]>(() => [
    ...SELECT_TEXTS,
    ...this.moneyFormatOptions().map((option) => option.label),
  ]);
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

  protected readonly moneyFormatOptions = computed<SelectOption[]>(() =>
    MONEY_FORMATS.map((format) => ({
      value: format,
      label: formatMoney(MONEY_EXAMPLE_CENTS, this.currency(), format),
    })),
  );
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
    monthStartOptions(this.savedMonthStartDay()),
  );
  protected readonly monthStartSelected = computed(() => String(this.savedMonthStartDay()));
  protected readonly monthStartFailed = signal(false);

  // «Otro…»: the day is typed in a dialog, not in the page, so the keyboard never scrolls the settings.
  protected readonly dayOpen = signal(false);
  protected readonly dayText = signal('');
  protected readonly dayFailed = signal(false);
  protected readonly dayValue = computed(() => {
    const text = this.dayText().trim();
    const day = Number(text);
    return text !== '' && Number.isInteger(day) && day >= 1 && day <= MAX_MONTH_START_DAY
      ? day
      : null;
  });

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

  protected readonly eraseWord = ERASE_WORD;
  protected readonly eraseOptions = ERASE_OPTIONS;
  protected readonly eraseOpen = signal(false);
  // The option chosen in the dialog; null while the two options are shown.
  protected readonly eraseScope = signal<EraseScope | null>(null);
  protected readonly eraseText = signal('');
  protected readonly erasing = signal(false);
  protected readonly eraseFailed = signal(false);
  protected readonly expensesErased = signal(false);
  protected readonly eraseChosen = computed(
    () => ERASE_OPTIONS.find((option) => option.scope === this.eraseScope()) ?? null,
  );
  protected readonly canErase = computed(
    () => isEraseConfirmed(this.eraseText()) && !this.erasing(),
  );

  protected openErase(): void {
    this.eraseText.set('');
    this.eraseFailed.set(false);
    this.expensesErased.set(false);
    this.eraseScope.set(null);
    this.eraseOpen.set(true);
  }

  protected chooseErase(scope: EraseScope): void {
    this.eraseText.set('');
    this.eraseFailed.set(false);
    this.eraseScope.set(scope);
  }

  protected backErase(): void {
    if (!this.erasing()) {
      this.eraseScope.set(null);
    }
  }

  protected closeErase(): void {
    if (!this.erasing()) {
      this.eraseOpen.set(false);
      this.eraseScope.set(null);
    }
  }

  protected onEraseInput(event: Event): void {
    this.eraseText.set((event.target as HTMLInputElement).value);
  }

  protected async confirmErase(event: Event): Promise<void> {
    event.preventDefault();
    const scope = this.eraseScope();
    if (scope === null || !this.canErase()) {
      return;
    }
    this.erasing.set(true);
    this.eraseFailed.set(false);
    try {
      const done =
        scope === 'all' ? await this.store.resetAll() : await this.store.deleteAllExpenses();
      if (!done) {
        this.eraseFailed.set(true);
        return;
      }
      this.eraseOpen.set(false);
      this.eraseScope.set(null);
      if (scope === 'all') {
        await this.router.navigateByUrl('/welcome', { replaceUrl: true });
      } else {
        this.expensesErased.set(true);
      }
    } catch {
      this.eraseFailed.set(true);
    } finally {
      this.erasing.set(false);
    }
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
