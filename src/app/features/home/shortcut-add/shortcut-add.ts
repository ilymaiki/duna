import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Category } from '../../../data/models';
import { Dialog } from '../../../shared/dialog/dialog';
import { Field } from '../../../shared/field/field';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'dn-shortcut-add',
  imports: [Dialog, Field, Icon, RouterLink],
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

  readonly closed = output<void>();
  readonly queryChange = output<string>();
  readonly add = output<string>();

  protected readonly hasQuery = computed(() => this.query().trim() !== '');
  protected readonly createParams = computed(() => {
    const name = this.query().trim();
    return name === '' ? { from: 'home' } : { from: 'home', name };
  });

  protected onQuery(event: Event): void {
    this.queryChange.emit((event.target as HTMLInputElement).value);
  }
}
