import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { currencySymbol, formatAmountInput } from '../../../../data/values/money/amount';
import { firstFreeColor } from '../../../../data/categories/categories';
import { DataStore } from '../../../../data/data-store';
import { MAX_SHORTCUTS, type CategoryColor } from '../../../../data/models';
import { limitFor } from '../../../../data/categories/limits';
import { monthKey } from '../../../../data/values/dates/month';
import { Button } from '../../../../shared/button/button';
import { Dialog } from '../../../../shared/dialog/dialog';
import { OpenDialogs } from '../../../../shared/dialog/open-dialogs';
import { Field } from '../../../../shared/field/field';
import { GoBack } from '../../../../shared/go-back/go-back';
import type { CategoryIcon } from '../../../../shared/icon/icons';
import { Switch } from '../../../../shared/switch/switch';
import { NotFoundMessage } from '../../../not-found/components/not-found-message/not-found-message';
import { ColorPicker } from '../../components/color-picker/color-picker';
import { IconPicker } from '../../components/icon-picker/icon-picker';
import {
  MAX_CATEGORY_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
} from '../../../../data/values/text/name';
import { validateCategoryForm } from './category-form-validation';

type SaveState = 'idle' | 'saving' | 'failed';

interface Draft {
  name?: string;
  description?: string;
  icon?: CategoryIcon;
  color?: CategoryColor;
  limit?: string;
  shortcut?: boolean;
}

@Component({
  imports: [Button, ColorPicker, Dialog, Field, IconPicker, NotFoundMessage, Switch],
  templateUrl: './category-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page l-page--flush' },
})
export class CategoryForm {
  protected readonly store = inject(DataStore);
  private readonly router = inject(Router);
  private readonly goBack = inject(GoBack);
  private readonly openDialogs = inject(OpenDialogs);

  private readonly route = inject(ActivatedRoute).snapshot;
  private readonly id = this.route.paramMap.get('id');

  protected readonly maxShortcuts = MAX_SHORTCUTS;
  protected readonly isEdit = this.id !== null;
  protected readonly fromHome = this.route.queryParamMap.get('from') === 'home';
  private readonly initialName = this.route.queryParamMap.get('name') ?? '';

  protected readonly category = computed(
    () => this.store.data()?.categories.find((c) => c.id === this.id) ?? null,
  );
  protected readonly missing = computed(
    () => this.store.status() === 'ready' && this.isEdit && this.category() === null,
  );
  protected readonly showShortcut = !this.isEdit && !this.fromHome;
  protected readonly shortcutsFull = computed(
    () => (this.store.data()?.shortcuts.length ?? 0) >= MAX_SHORTCUTS,
  );
  protected readonly symbol = computed(() =>
    currencySymbol(this.store.data()?.settings.currency ?? 'EUR'),
  );

  private readonly draft = signal<Draft>({});
  protected readonly submitted = signal(false);
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly pinOffer = signal<{ id: string; name: string } | null>(null);
  protected readonly pinning = signal(false);

  protected readonly name = computed(
    () => this.draft().name ?? this.category()?.name ?? this.initialName,
  );
  protected readonly description = computed(
    () => this.draft().description ?? this.category()?.description ?? '',
  );
  protected readonly icon = computed<CategoryIcon>(
    () => this.draft().icon ?? this.category()?.icon ?? 'other',
  );
  protected readonly color = computed<CategoryColor>(
    () =>
      this.draft().color ??
      this.category()?.color ??
      firstFreeColor(this.store.data()?.categories ?? []),
  );
  protected readonly limit = computed(() => {
    const draft = this.draft().limit;
    if (draft !== undefined) {
      return draft;
    }
    const data = this.store.data();
    if (this.id === null || data === null) {
      return '';
    }
    const cents = limitFor(data.limits, this.id, monthKey(new Date(), data.settings.monthStartDay));
    return cents === null ? '' : formatAmountInput(cents);
  });
  protected readonly shortcut = computed(
    () => this.showShortcut && !this.shortcutsFull() && (this.draft().shortcut ?? false),
  );

  protected readonly validation = computed(() =>
    validateCategoryForm(
      { name: this.name(), limit: this.limit(), description: this.description() },
      this.store.data()?.categories ?? [],
      this.id ?? undefined,
    ),
  );
  protected readonly nameError = computed(() =>
    this.submitted() ? this.validation().nameError : null,
  );
  protected readonly descriptionError = computed(() =>
    this.submitted() ? this.validation().descriptionError : null,
  );
  protected readonly maxName = MAX_CATEGORY_NAME_LENGTH;
  protected readonly maxDescription = MAX_DESCRIPTION_LENGTH;
  protected readonly nameLength = computed(() => Array.from(this.name()).length);
  protected readonly descriptionLength = computed(() => Array.from(this.description()).length);
  protected readonly limitError = computed(() =>
    this.submitted() ? this.validation().limitError : null,
  );

  protected setDraft(patch: Draft): void {
    this.draft.update((draft) => ({ ...draft, ...patch }));
    this.saveState.set('idle');
  }

  protected onText(field: 'name' | 'description' | 'limit', event: Event): void {
    this.setDraft({ [field]: (event.target as HTMLInputElement | HTMLTextAreaElement).value });
  }

  protected onShortcut(event: Event): void {
    this.setDraft({ shortcut: (event.target as HTMLInputElement).checked });
  }

  private backToHome(reopenAdd = false): Promise<boolean> {
    const queryParams = reopenAdd ? { edit: '1', add: '1' } : { edit: '1' };
    return this.router.navigate(['/'], { queryParams, replaceUrl: true });
  }

  protected cancel(): void {
    if (this.fromHome) {
      void this.backToHome(true);
    } else {
      this.goBack.go();
    }
  }

  protected declinePin(): void {
    void this.backToHome(true);
  }

  protected async confirmPin(): Promise<void> {
    const offer = this.pinOffer();
    if (offer === null || this.pinning()) {
      return;
    }
    this.pinning.set(true);
    try {
      await this.store.addShortcut(offer.id);
    } finally {
      this.pinning.set(false);
    }
    await this.backToHome();
  }

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(true);
    const validation = this.validation();
    if (!validation.valid || this.saveState() === 'saving') {
      return;
    }
    const input = {
      name: validation.name,
      description: this.description(),
      icon: this.icon(),
      color: this.color(),
      limitCents: validation.limitCents,
    };
    this.saveState.set('saving');
    try {
      if (this.id === null) {
        const id = await this.store.createCategory(input, {
          addShortcut: !this.fromHome && this.shortcut(),
        });
        if (id === null) {
          this.saveState.set('failed');
          return;
        }
        this.saveState.set('idle');
        if (this.fromHome) {
          await this.openDialogs.leaveTop();
          this.pinOffer.set({ id, name: validation.name });
        } else {
          await this.router.navigate(['/categories', id], { replaceUrl: true });
        }
      } else {
        const ok = await this.store.updateCategory(this.id, input);
        if (!ok) {
          this.saveState.set('failed');
          return;
        }
        this.saveState.set('idle');
        this.goBack.go(`/categories/${this.id}`);
      }
    } catch {
      this.saveState.set('failed');
    }
  }
}
