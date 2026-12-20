import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { formatMoney } from '../../data/values/amount';
import { DataStore } from '../../data/data-store';
import { MAX_SHORTCUTS } from '../../data/models';
import { monthKey } from '../../data/values/month';
import { isoDate } from '../../data/values/date';
import { Button } from '../../shared/button/button';
import { FirstGreeting } from '../../shared/first-greeting/first-greeting';
import { Icon } from '../../shared/icon/icon';
import { CategoryCard } from './category-card/category-card';
import { isLongGreeting, pickGreeting } from './greeting';
import {
  buildSegments,
  monthTitle,
  summarizeMonth,
  type CategorySummary,
  type LimitStatus,
} from './month-summary';
import { shortcutCards } from './shortcut-cards';
import { ShortcutAdd } from './shortcut-add/shortcut-add';
import { availableForShortcut } from './shortcut-options';
import { CategoryColorPipe } from '../../shared/category-color/category-color.pipe';

const LAUNCH_ROLL = Math.random();

// The card fades out first and then its row closes up (what is below slides up).
function playRemoval(row: HTMLElement): Animation | null {
  if (typeof row.animate !== 'function') {
    return null;
  }
  const style = getComputedStyle(row);
  const gap = parseFloat(getComputedStyle(row.parentElement ?? row).rowGap) || 0;
  const duration =
    parseFloat(style.getPropertyValue('--dn-sys-duration-dialog')) *
    (style.getPropertyValue('--dn-sys-duration-dialog').trim().endsWith('ms') ? 0.8 : 800);
  if (!duration) {
    return null;
  }
  row.style.overflow = 'hidden';
  return row.animate(
    [
      { opacity: 1, blockSize: `${row.offsetHeight}px`, marginBlockStart: '0px' },
      { opacity: 0, offset: 0.45 },
      { opacity: 0, blockSize: '0px', marginBlockStart: `${-gap}px` },
    ],
    { duration, easing: 'ease-out', fill: 'forwards' },
  );
}

@Component({
  imports: [
    Button,
    CdkDrag,
    CdkDragHandle,
    CdkDropList,
    Icon,
    CategoryCard,
    RouterLink,
    ShortcutAdd,
    CategoryColorPipe,
  ],
  styleUrl: './home.scss',
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  // The shortcut that has just been added: its card plays an entrance animation.
  protected readonly justAdded = signal<readonly string[]>([]);
  protected readonly addQuery = signal('');
  protected readonly addSaving = signal(false);
  protected readonly addFailed = signal(false);

  private readonly now = new Date();
  private readonly month = computed(() =>
    monthKey(this.now, this.store.data()?.settings.monthStartDay ?? 1),
  );

  protected readonly title = computed(() => monthTitle(this.month()));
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
  // Spent today (the phone's day), shown under the month total. Null when nothing was spent.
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
      label: over ? 'Te has pasado' : 'Te queda',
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

  protected async remove(category: CategorySummary, row: HTMLElement): Promise<void> {
    if (this.saving()) {
      return;
    }
    const leaving = playRemoval(row);
    await leaving?.finished.catch(() => undefined);
    await this.change(() => this.store.removeShortcut(category.id));
    // If it could not be saved the card stays: bring it back.
    leaving?.cancel();
    row.style.removeProperty('overflow');
  }

  protected async drop(event: CdkDragDrop<unknown>): Promise<void> {
    if (event.previousIndex === event.currentIndex) {
      return;
    }
    await this.change(() => this.store.moveShortcut(event.previousIndex, event.currentIndex));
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
