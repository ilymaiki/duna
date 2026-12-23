import { Injectable, signal } from '@angular/core';
import type { SortKey } from '../../logic/category-sort';

@Injectable({ providedIn: 'root' })
export class CategoryListView {
  readonly sortKey = signal<SortKey>('pinned');
  readonly requestedPage = signal(0);
}
