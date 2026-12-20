import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BackgroundPage } from './background-page';

@Component({
  imports: [NgComponentOutlet, RouterOutlet],
  templateUrl: './modal-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalLayout {
  protected readonly page = inject(BackgroundPage).current();
}
