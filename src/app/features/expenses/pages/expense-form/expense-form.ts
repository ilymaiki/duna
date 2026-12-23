import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { cleanShortcuts } from '../../../../data/categories/shortcuts';
import { DataStore } from '../../../../data/data-store';
import type { ExpenseInput } from '../../../../data/expenses/expenses';
import { currencySymbol, formatAmountInput } from '../../../../data/values/money/amount';
import { addDays, isoDate } from '../../../../data/values/dates/date';
import {
  capitalizedMonthYearLabel,
  dayShortMonthYearLabel,
} from '../../../../data/values/dates/date-labels';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';
import { Button } from '../../../../shared/button/button';
import { DatePicker } from '../../../../shared/date-picker/date-picker';
import { Dialog } from '../../../../shared/dialog/dialog';
import { Field } from '../../../../shared/field/field';
import { GoBack } from '../../../../shared/go-back/go-back';
import { Icon } from '../../../../shared/icon/icon';
import { NotFoundMessage } from '../../../not-found/components/not-found-message/not-found-message';
import { CategoryPicker } from '../../components/category-picker/category-picker';
import { editWarningMonths } from './edit-warning-months';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from '../../../../data/values/text/name';
import { validateExpenseForm } from './expense-form-validation';

type SaveState = 'idle' | 'saving' | 'failed';

interface Draft {
  amount?: string;
  categoryId?: string | null;
  title?: string;
  date?: string;
  description?: string;
}

const TITLE_EXAMPLES: readonly string[] = [
  'Café',
  'Supermercado',
  'Gasolina',
  'Cine',
  'Farmacia',
  'Cena con amigos',
  'Billete de tren',
  'Libro',
  'Peluquería',
  'Regalo de cumpleaños',
];

let lastTitleExample = -1;

function nextTitleExample(): string {
  let index = Math.floor(Math.random() * TITLE_EXAMPLES.length);
  if (index === lastTitleExample) {
    index = (index + 1) % TITLE_EXAMPLES.length;
  }
  lastTitleExample = index;
  return `Ej. ${TITLE_EXAMPLES[index]}`;
}

@Component({
  imports: [
    Button,
    CategoryColorPipe,
    CategoryPicker,
    DatePicker,
    Dialog,
    Field,
    Icon,
    NotFoundMessage,
  ],
  templateUrl: './expense-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page l-page--flush' },
})
export class ExpenseForm {
  protected readonly store = inject(DataStore);
  private readonly goBack = inject(GoBack);
  private readonly route = inject(ActivatedRoute).snapshot;

  protected readonly today = isoDate(new Date());
  protected readonly yesterday = addDays(this.today, -1);
  private readonly initialCategory = this.route.queryParamMap.get('category');
  private readonly id = this.route.paramMap?.get('id') ?? null;

  protected readonly isEdit = this.id !== null;
  protected readonly expense = computed(
    () => this.store.data()?.expenses.find((e) => e.id === this.id) ?? null,
  );
  protected readonly missing = computed(
    () => this.store.status() === 'ready' && this.isEdit && this.expense() === null,
  );

  protected readonly categories = computed(() =>
    (this.store.data()?.categories ?? []).filter((category) => !category.archived),
  );
  protected readonly pickerOptions = computed(() => {
    const own = this.expense()?.categoryId;
    return (this.store.data()?.categories ?? []).filter(
      (category) => !category.archived || category.id === own,
    );
  });
  protected readonly pickerOpen = signal(false);
  protected readonly datePickerOpen = signal(false);
  protected readonly chips = computed(() => {
    const categories = this.categories();
    const chips = cleanShortcuts(this.store.data()?.shortcuts ?? [], categories).map((id) =>
      categories.find((category) => category.id === id)!,
    );
    const chosen = this.pickerOptions().find((item) => item.id === this.categoryId());
    if (chosen && !chips.includes(chosen)) {
      chips.push(chosen);
    }
    return chips;
  });
  protected readonly symbol = computed(() =>
    currencySymbol(this.store.data()?.settings.currency ?? 'EUR'),
  );

  protected readonly titleExample = nextTitleExample();

  private readonly draft = signal<Draft>({});
  protected readonly submitted = signal(false);
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly confirmOpen = signal(false);

  private readonly pastMonthsChangedByEdit = computed(() => {
    const original = this.expense()?.date;
    if (!this.isEdit || original === undefined) {
      return [];
    }
    return editWarningMonths(
      original,
      this.date(),
      this.today,
      this.store.data()?.settings.monthStartDay ?? 1,
    );
  });
  protected readonly warningText = computed(() => {
    const names = this.pastMonthsChangedByEdit().map((month) =>
      capitalizedMonthYearLabel(month).toLowerCase(),
    );
    if (names.length === 0) {
      return '';
    }
    return names.length === 1
      ? `Cambiará el total de ${names[0]}.`
      : `Cambiará los totales de ${names[0]} y ${names[1]}.`;
  });

  protected readonly amount = computed(() => {
    const expense = this.expense();
    return this.draft().amount ?? (expense === null ? '' : formatAmountInput(expense.amountCents));
  });
  protected readonly categoryId = computed<string | null>(() => {
    const chosen = this.draft().categoryId;
    if (chosen !== undefined) {
      return chosen;
    }
    if (this.isEdit) {
      return this.expense()?.categoryId ?? null;
    }
    return this.categories().find((category) => category.id === this.initialCategory)?.id ?? null;
  });
  protected readonly title = computed(() => this.draft().title ?? this.expense()?.title ?? '');
  protected readonly date = computed(() => this.draft().date ?? this.expense()?.date ?? this.today);
  protected readonly description = computed(
    () => this.draft().description ?? this.expense()?.description ?? '',
  );
  protected readonly dateLabel = computed(() => dayShortMonthYearLabel(this.date()));

  protected readonly validation = computed(() =>
    validateExpenseForm(
      {
        amount: this.amount(),
        categoryId: this.categoryId(),
        title: this.title(),
        date: this.date(),
        description: this.description(),
      },
      this.categoriesAcceptingOwnArchived(),
      this.today,
    ),
  );
  protected readonly amountError = computed(() =>
    this.submitted() ? this.validation().amountError : null,
  );
  protected readonly categoryError = computed(() =>
    this.submitted() ? this.validation().categoryError : null,
  );
  protected readonly titleError = computed(() =>
    this.submitted() ? this.validation().titleError : null,
  );
  protected readonly dateError = computed(() =>
    this.submitted() ? this.validation().dateError : null,
  );
  protected readonly maxTitle = MAX_TITLE_LENGTH;
  protected readonly titleLength = computed(() => Array.from(this.title()).length);
  protected readonly maxDescription = MAX_DESCRIPTION_LENGTH;
  protected readonly descriptionLength = computed(() => Array.from(this.description()).length);
  protected readonly descriptionError = computed(() =>
    this.submitted() ? this.validation().descriptionError : null,
  );

  private categoriesAcceptingOwnArchived() {
    const own = this.expense()?.categoryId;
    return (this.store.data()?.categories ?? []).map((category) =>
      category.id === own && category.archived ? { ...category, archived: false } : category,
    );
  }

  protected setDraft(patch: Draft): void {
    this.draft.update((draft) => ({ ...draft, ...patch }));
    this.saveState.set('idle');
  }

  protected onText(field: 'amount' | 'title' | 'description', event: Event): void {
    this.setDraft({ [field]: (event.target as HTMLInputElement | HTMLTextAreaElement).value });
  }

  protected pickCategory(id: string): void {
    this.setDraft({ categoryId: id });
    this.pickerOpen.set(false);
  }

  protected pickDate(iso: string): void {
    this.setDraft({ date: iso });
    this.datePickerOpen.set(false);
  }

  protected cancel(): void {
    this.goBack.go(this.id === null ? '/' : `/expenses/${this.id}`);
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(true);
    const input = this.validation().input;
    if (input === null || this.saveState() === 'saving') {
      return;
    }
    if (this.pastMonthsChangedByEdit().length > 0) {
      this.confirmOpen.set(true);
      return;
    }
    await this.persist(input);
  }

  protected closeConfirm(): void {
    this.confirmOpen.set(false);
  }

  protected async confirmSave(): Promise<void> {
    const input = this.validation().input;
    this.confirmOpen.set(false);
    if (input === null || this.saveState() === 'saving') {
      return;
    }
    await this.persist(input);
  }

  private async persist(input: ExpenseInput): Promise<void> {
    this.saveState.set('saving');
    try {
      if (this.id !== null) {
        const ok = await this.store.updateExpense(this.id, input);
        if (!ok) {
          this.saveState.set('failed');
          return;
        }
        this.saveState.set('idle');
        this.goBack.go(`/expenses/${this.id}`);
        return;
      }
      const id = await this.store.addExpense(input);
      if (id === null) {
        this.saveState.set('failed');
        return;
      }
      this.saveState.set('idle');
      this.goBack.go('/');
    } catch {
      this.saveState.set('failed');
    }
  }
}
