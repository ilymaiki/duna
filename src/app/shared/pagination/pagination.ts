import { computed, signal, type Signal, type WritableSignal } from '@angular/core';

export const PAGE_SIZE = 5;

export function countPages(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

export function pageOf(index: number): number {
  return Math.floor(Math.max(0, index) / PAGE_SIZE);
}

export function clampPage(page: number, total: number): number {
  return Math.min(Math.max(0, page), countPages(total) - 1);
}

export function createPagination<T>(
  items: Signal<readonly T[]>,
  requestedPage: WritableSignal<number> = signal(0),
) {
  const pageCount = computed(() => countPages(items().length));
  const page = computed(() => clampPage(requestedPage(), items().length));
  const pages = computed(() =>
    Array.from({ length: pageCount() }, (_, index) =>
      items().slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE),
    ),
  );

  return {
    pageCount,
    page,
    pages,
    goTo(target: number): void {
      requestedPage.set(clampPage(target, items().length));
    },
  };
}
