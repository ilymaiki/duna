import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../../../../shared/icon/icon';
import type { IconName } from '../../../../shared/icon/icons';

export interface AuthorLink {
  readonly icon: IconName;
  readonly label: string;
  readonly href: string;
}

@Component({
  selector: 'dn-author-links',
  imports: [Icon],
  styleUrl: './author-links.scss',
  templateUrl: './author-links.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthorLinks {
  readonly links = input.required<readonly AuthorLink[]>();
}
