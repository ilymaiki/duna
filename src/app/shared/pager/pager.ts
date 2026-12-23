import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';

@Component({
  selector: 'nav[dnPager]',
  imports: [Button, Icon],
  templateUrl: './pager.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'c-pager' },
})
export class Pager {
  readonly page = input.required<number>();
  readonly pageCount = input.required<number>();

  readonly pageChange = output<number>();
}
