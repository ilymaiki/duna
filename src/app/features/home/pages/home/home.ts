import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatMoney } from '../../../../data/values/money/amount';
import { DataStore } from '../../../../data/data-store';
import { MAX_SHORTCUTS } from '../../../../data/models';
import { monthKey } from '../../../../data/values/dates/month';
import { isoDate } from '../../../../data/values/dates/date';
import { Button } from '../../../../shared/button/button';
import { FirstGreeting } from '../../../../shared/first-greeting/first-greeting';
import { Icon } from '../../../../shared/icon/icon';
import { MonthCard } from '../../components/month-card/month-card';
import {
  ShortcutList,
  type ShortcutMove,
  type ShortcutRemoval,
} from '../../components/shortcut-list/shortcut-list';
import { isLongGreeting, pickGreeting } from '../../logic/greeting';
import type { LimitStatus } from '../../../../data/categories/limits';
import { summarizeMonth } from '../../../../data/categories/month-summary';
import { buildSegments } from '../../components/month-card/month-card-segments';
import { capitalizedMonthYearLabel } from '../../../../data/values/dates/date-labels';
import { shortcutCards } from '../../components/shortcut-list/shortcut-cards';
import { ShortcutAdd } from '../../components/shortcut-add/shortcut-add';
import { availableForShortcut } from '../../components/shortcut-add/shortcut-options';

const LAUNCH_ROLL = Math.random();

@Component({
  imports: [Button, Icon, MonthCard, ShortcutAdd, ShortcutList],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page', '[class.l-page--fit]': '!editing()' },
})
export class Home {
  protected readonly store = inject(DataStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly firstVisit = inject(FirstGreeting).take();

  protected readonly editing = signal(this.route.snapshot.queryParamMap.get('edit') === '1');
  protected readonly saving = signal(false);
  protected readonly saveFailed = signal(false);
  protected readonly restored = this.route.snapshot.queryParamMap.get('add') === '1';
  protected readonly addDialogOpen = signal(this.restored);
  protected readonly justAdded = signal<readonly string[]>([]);
  protected readonly addQuery = signal('');
  protected readonly addSaving = signal(false);
  protected readonly addFailed = signal(false);

  private readonly now = new Date();
  private readonly month = computed(() =>
    monthKey(this.now, this.store.data()?.settings.monthStartDay ?? 1),
  );

  protected readonly title = computed(() => capitalizedMonthYearLabel(this.month()));
  protected readonly moneyFormat = computed(
    () => this.store.data()?.settings.moneyFormat ?? 'comma',
  );
  protected readonly currency = computed(() => this.store.data()?.settings.currency ?? 'EUR');
  protected readonly summary = computed(() => {
    const data = this.store.data();
    return data === null ? null : summarizeMonth(data, this.month());
  });
  protected readonly cards = computed(() => {
    const data = this.store.data();
    const summary = this.summary();
    return data === null || summary === null
      ? []
      : shortcutCards(summary.categories, data.shortcuts);
  });
  protected readonly canAdd = computed(() => this.cards().length < MAX_SHORTCUTS);
  protected readonly freeSlots = computed(() => MAX_SHORTCUTS - this.cards().length);
  protected readonly addOptions = computed(() => {
    const data = this.store.data();
    return data === null
      ? []
      : availableForShortcut(data.categories, data.shortcuts, this.addQuery());
  });
  protected readonly total = computed(() => {
    const summary = this.summary();
    return summary === null
      ? null
      : formatMoney(summary.totalCents, this.currency(), this.moneyFormat());
  });
  protected readonly today = computed(() => {
    const data = this.store.data();
    if (data === null) {
      return null;
    }
    const today = isoDate(this.now);
    const cents = data.expenses
      .filter((expense) => expense.date === today)
      .reduce((sum, expense) => sum + expense.amountCents, 0);
    return cents > 0 ? formatMoney(cents, this.currency(), this.moneyFormat()) : null;
  });
  protected readonly budget = computed(() => {
    const budget = this.summary()?.budget ?? null;
    if (budget === null) {
      return null;
    }
    const over = budget.remainingCents < 0;
    return {
      over,
      label: over ? 'Excedido' : 'Te queda',
      amount: formatMoney(Math.abs(budget.remainingCents), this.currency(), this.moneyFormat()),
      limit: formatMoney(budget.limitCents, this.currency(), this.moneyFormat()),
    };
  });
  protected readonly segments = computed(() => {
    const summary = this.summary();
    return summary === null ? [] : buildSegments(summary.categories, summary.totalCents);
  });
  protected readonly greetingIsSmall = computed(() => isLongGreeting(this.greeting() ?? ''));
  protected readonly greeting = computed(() => {
    const data = this.store.data();
    const summary = this.summary();
    if (data === null || summary === null) {
      return null;
    }
    const limitStatuses = summary.categories
      .map((category) => category.status)
      .filter((status): status is LimitStatus => status !== null);
    return pickGreeting(
      {
        name: data.settings.name,
        now: this.now,
        limitStatuses,
      },
      LAUNCH_ROLL,
      this.firstVisit,
    );
  });

  constructor() {
    if (this.editing() || this.addDialogOpen()) {
      void this.router.navigate(['/'], { replaceUrl: true });
    }
  }

  protected toggleEditing(): void {
    this.saveFailed.set(false);
    this.editing.update((editing) => !editing);
  }

  protected async remove(removal: ShortcutRemoval): Promise<void> {
    await removal.left;
    await this.change(() => this.store.removeShortcut(removal.id));
    removal.restore();
  }

  protected async drop({ previousIndex, currentIndex }: ShortcutMove): Promise<void> {
    if (previousIndex === currentIndex) {
      return;
    }
    await this.change(() => this.store.moveShortcut(previousIndex, currentIndex));
  }

  protected clearJustAdded(id: string): void {
    this.justAdded.update((current) => current.filter((item) => item !== id));
  }

  protected openAdd(): void {
    if (!this.canAdd()) {
      return;
    }
    this.addQuery.set('');
    this.addFailed.set(false);
    this.addDialogOpen.set(true);
  }

  protected closeAdd(): void {
    this.addDialogOpen.set(false);
  }

  protected async addShortcut(id: string): Promise<void> {
    await this.addShortcuts([id]);
  }

  protected async addShortcuts(ids: string[]): Promise<void> {
    if (this.addSaving() || ids.length === 0) {
      return;
    }
    this.addSaving.set(true);
    this.addFailed.set(false);
    try {
      const added: string[] = [];
      for (const id of ids) {
        if (!(await this.store.addShortcut(id))) {
          break;
        }
        added.push(id);
      }
      this.justAdded.update((current) => [...current, ...added]);
      if (added.length === ids.length) {
        this.addDialogOpen.set(false);
        this.addQuery.set('');
      } else {
        this.addFailed.set(true);
      }
    } catch {
      this.addFailed.set(true);
    } finally {
      this.addSaving.set(false);
    }
  }

  private async change(action: () => Promise<boolean>): Promise<void> {
    if (this.saving()) {
      return;
    }
    this.saving.set(true);
    this.saveFailed.set(false);
    try {
      if (!(await action())) {
        this.saveFailed.set(true);
      }
    } catch {
      this.saveFailed.set(true);
    } finally {
      this.saving.set(false);
    }
  }
}
