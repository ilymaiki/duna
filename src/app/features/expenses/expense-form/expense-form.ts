import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { cleanShortcuts } from '../../../data/categories/shortcuts';
import { DataStore } from '../../../data/data-store';
import { currencySymbol } from '../../../data/values/amount';
import { addDays, isoDate } from '../../../data/values/date';
import { CategoryColorPipe } from '../../../shared/category-color/category-color.pipe';
import { Button } from '../../../shared/button/button';
import { DatePicker } from '../../../shared/date-picker/date-picker';
import { Dialog } from '../../../shared/dialog/dialog';
import { Field } from '../../../shared/field/field';
import { GoBack } from '../../../shared/go-back/go-back';
import { Icon } from '../../../shared/icon/icon';
import { CategoryPicker } from '../category-picker/category-picker';
import { shortDateLabel } from './short-date-label';
import { validateExpenseForm } from './expense-form-validation';

type SaveState = 'idle' | 'saving' | 'failed';

interface Draft {
  amount?: string;
  categoryId?: string | null;
  title?: string;
  date?: string;
  description?: string;
}

@Component({
  selector: 'dn-expense-form',
  imports: [Button, CategoryColorPipe, CategoryPicker, DatePicker, Dialog, Field, Icon],
  styleUrl: './expense-form.scss',
  templateUrl: './expense-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseForm {
  protected readonly store = inject(DataStore);
  private readonly goBack = inject(GoBack);
  private readonly route = inject(ActivatedRoute).snapshot;

  protected readonly today = isoDate(new Date());
  protected readonly yesterday = addDays(this.today, -1);
  private readonly initialCategory = this.route.queryParamMap.get('category');

  protected readonly categories = computed(() =>
    (this.store.data()?.categories ?? []).filter((category) => !category.archived),
  );
  protected readonly pickerOpen = signal(false);
  protected readonly datePickerOpen = signal(false);
  protected readonly chips = computed(() => {
    const categories = this.categories();
    const chips = cleanShortcuts(this.store.data()?.shortcuts ?? [], categories).map((id) =>
      categories.find((category) => category.id === id)!,
    );
    const chosen = categories.find((item) => item.id === this.categoryId());
    if (chosen && !chips.includes(chosen)) {
      chips.push(chosen);
    }
    return chips;
  });
  protected readonly symbol = computed(() =>
    currencySymbol(this.store.data()?.settings.currency ?? 'EUR'),
  );

  private readonly draft = signal<Draft>({});
  protected readonly submitted = signal(false);
  protected readonly saveState = signal<SaveState>('idle');

  protected readonly amount = computed(() => this.draft().amount ?? '');
  protected readonly categoryId = computed<string | null>(() => {
    const chosen = this.draft().categoryId;
    if (chosen !== undefined) {
      return chosen;
    }
    return this.categories().find((category) => category.id === this.initialCategory)?.id ?? null;
  });
  protected readonly title = computed(() => this.draft().title ?? '');
  protected readonly date = computed(() => this.draft().date ?? this.today);
  protected readonly description = computed(() => this.draft().description ?? '');
  protected readonly dateLabel = computed(() => shortDateLabel(this.date()));

  protected readonly validation = computed(() =>
    validateExpenseForm(
      {
        amount: this.amount(),
        categoryId: this.categoryId(),
        title: this.title(),
        date: this.date(),
        description: this.description(),
      },
      this.store.data()?.categories ?? [],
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
  protected readonly descriptionError = computed(() =>
    this.submitted() ? this.validation().descriptionError : null,
  );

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
    this.goBack.go('/');
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(true);
    const input = this.validation().input;
    if (input === null || this.saveState() === 'saving') {
      return;
    }
    this.saveState.set('saving');
    try {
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
