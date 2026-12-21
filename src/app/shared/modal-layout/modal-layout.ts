import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Injector, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BACKGROUND_QUERY, BackgroundPage } from './background-page';

@Component({
  imports: [NgComponentOutlet, RouterOutlet],
  templateUrl: './modal-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalLayout {
  private readonly background = inject(BackgroundPage);

  protected readonly page = this.background.current();
  protected readonly pageInjector = Injector.create({
    providers: [{ provide: BACKGROUND_QUERY, useValue: this.background.queryParamMap() }],
    parent: inject(Injector),
  });
}
