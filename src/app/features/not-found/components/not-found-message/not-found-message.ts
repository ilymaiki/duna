import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../../../shared/button/button';
import { Icon } from '../../../../shared/icon/icon';
import { NotFoundIllustration } from '../not-found-illustration/not-found-illustration';

@Component({
  selector: 'dn-not-found-message',
  imports: [Button, Icon, NotFoundIllustration, RouterLink],
  templateUrl: './not-found-message.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page g--padding-block-12' },
})
export class NotFoundMessage {}
