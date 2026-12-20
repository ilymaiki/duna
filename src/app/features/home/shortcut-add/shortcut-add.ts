import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MAX_SHORTCUTS, type Category } from '../../../data/models';
import { Button } from '../../../shared/button/button';
import { Dialog } from '../../../shared/dialog/dialog';
import { Field } from '../../../shared/field/field';
import { Icon } from '../../../shared/icon/icon';
import { CategoryColorPipe } from '../../../shared/category-color/category-color.pipe';

const LONG_PRESS_MS = 450;
const PAGE_SIZE = 5;

@Component({
  selector: 'dn-shortcut-add',
  imports: [Button, Dialog, Field, Icon, RouterLink, CategoryColorPipe],
  styleUrl: './shortcut-add.scss',
  templateUrl: './shortcut-add.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShortcutAdd {
  readonly open = input(false);
  readonly query = input('');
  readonly options = input<Category[]>([]);
  readonly saving = input(false);
  readonly failed = input(false);
  readonly slots = input(MAX_SHORTCUTS);

  readonly closed = output<void>();
  readonly queryChange = output<string>();
  readonly add = output<string>();
  readonly addMany = output<string[]>();

  protected readonly selected = signal<readonly string[]>([]);
  protected readonly selecting = computed(() => this.selected().length > 0);
  private readonly requestedPage = signal(0);
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.options().length / PAGE_SIZE)),
  );
  protected readonly page = computed(() => Math.min(this.requestedPage(), this.pageCount() - 1));
  protected readonly visibleOptions = computed(() =>
    this.options().slice(this.page() * PAGE_SIZE, (this.page() + 1) * PAGE_SIZE),
  );

  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private pressed = false;

  protected readonly hasQuery = computed(() => this.query().trim() !== '');
  protected readonly createParams = computed(() => {
    const name = this.query().trim();
    return name === '' ? { from: 'home' } : { from: 'home', name };
  });

  protected onQuery(event: Event): void {
    this.requestedPage.set(0);
    this.queryChange.emit((event.target as HTMLInputElement).value);
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected startPress(id: string): void {
    this.cancelPress();
    this.pressed = false;
    if (this.slots() < 2) {
      return;
    }
    this.pressTimer = setTimeout(() => {
      this.pressTimer = null;
      this.pressed = true;
      this.toggle(id);
    }, LONG_PRESS_MS);
  }

  protected cancelPress(): void {
    if (this.pressTimer !== null) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  protected choose(id: string): void {
    if (this.pressed) {
      this.pressed = false;
      return;
    }
    if (this.selecting()) {
      this.toggle(id);
      return;
    }
    this.add.emit(id);
  }

  protected goToPage(offset: number): void {
    this.requestedPage.set(Math.min(Math.max(this.page() + offset, 0), this.pageCount() - 1));
  }

  protected clearSelection(): void {
    this.selected.set([]);
  }

  protected confirm(): void {
    this.addMany.emit([...this.selected()]);
  }

  private toggle(id: string): void {
    this.selected.update((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      return current.length < this.slots() ? [...current, id] : current;
    });
  }
}
