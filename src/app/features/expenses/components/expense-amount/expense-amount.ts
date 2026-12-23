import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'dn-expense-amount',
  styleUrl: './expense-amount.scss',
  templateUrl: './expense-amount.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseAmount {
  readonly amount = input.required<string>();
}
