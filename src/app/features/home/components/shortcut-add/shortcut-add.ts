import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MAX_SHORTCUTS, type Category } from '../../../../data/models';
import { Button } from '../../../../shared/button/button';
import { Dialog } from '../../../../shared/dialog/dialog';
import { Field } from '../../../../shared/field/field';
import { Icon } from '../../../../shared/icon/icon';
import { createLongPress } from '../../../../shared/long-press/long-press';
import { Pager } from '../../../../shared/pager/pager';
import { createPagination } from '../../../../shared/pagination/pagination';
import { CategoryColorPipe } from '../../../../shared/category-color/category-color.pipe';

@Component({
  selector: 'dn-shortcut-add',
  imports: [Button, Dialog, Field, Icon, Pager, RouterLink, CategoryColorPipe],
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
  protected readonly pagination = createPagination(this.options);
  protected readonly visibleOptions = computed(
    () => this.pagination.pages()[this.pagination.page()],
  );

  private readonly longPress = createLongPress();

  protected readonly hasQuery = computed(() => this.query().trim() !== '');
  protected readonly createParams = computed(() => {
    const name = this.query().trim();
    return name === '' ? { from: 'home' } : { from: 'home', name };
  });

  protected onQuery(event: Event): void {
    this.pagination.goTo(0);
    this.queryChange.emit((event.target as HTMLInputElement).value);
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  protected startPress(id: string): void {
    this.longPress.start(() => this.toggle(id), this.slots() >= 2);
  }

  protected cancelPress(): void {
    this.longPress.cancel();
  }

  protected choose(id: string): void {
    if (this.longPress.consume()) {
      return;
    }
    if (this.selecting()) {
      this.toggle(id);
      return;
    }
    this.add.emit(id);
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
