import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../../shared/button/button';
import { Icon } from '../../shared/icon/icon';

@Component({
  imports: [Button, Icon, RouterLink],
  styleUrl: './not-found.scss',
  templateUrl: './not-found.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
