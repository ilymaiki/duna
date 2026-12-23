import { signal } from '@angular/core';
import { clampPage, countPages, createPagination, pageOf } from './pagination';

describe('countPages', () => {
  it('counts pages of 5, with at least one', () => {
    expect(countPages(0)).toBe(1);
    expect(countPages(5)).toBe(1);
    expect(countPages(6)).toBe(2);
    expect(countPages(11)).toBe(3);
  });
});

describe('pageOf', () => {
  it('finds the page of an index', () => {
    expect(pageOf(0)).toBe(0);
    expect(pageOf(4)).toBe(0);
    expect(pageOf(5)).toBe(1);
    expect(pageOf(-1)).toBe(0);
  });
});

describe('clampPage', () => {
  it('keeps a page inside the range', () => {
    expect(clampPage(5, 6)).toBe(1);
    expect(clampPage(-2, 6)).toBe(0);
    expect(clampPage(1, 6)).toBe(1);
  });
});

describe('createPagination', () => {
  const items = () => signal<readonly number[]>([1, 2, 3, 4, 5, 6, 7]);

  it('splits the items into pages of 5', () => {
    const pagination = createPagination(items());
    expect(pagination.pageCount()).toBe(2);
    expect(pagination.pages()).toEqual([
      [1, 2, 3, 4, 5],
      [6, 7],
    ]);
  });

  it('moves inside the range', () => {
    const pagination = createPagination(items());
    pagination.goTo(9);
    expect(pagination.page()).toBe(1);
    pagination.goTo(-1);
    expect(pagination.page()).toBe(0);
  });

  it('goes back when the page no longer exists', () => {
    const list = items();
    const pagination = createPagination(list);
    pagination.goTo(1);
    list.set([1]);
    expect(pagination.page()).toBe(0);
  });

  it('keeps the page in the signal it is given', () => {
    const requested = signal(1);
    const pagination = createPagination(items(), requested);
    expect(pagination.page()).toBe(1);
    pagination.goTo(0);
    expect(requested()).toBe(0);
  });
});
