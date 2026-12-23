import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NotFoundMessage } from '../../components/not-found-message/not-found-message';

@Component({
  imports: [NotFoundMessage],
  templateUrl: './not-found.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
