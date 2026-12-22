import { TestBed } from '@angular/core/testing';
import { createDefaultData } from '../../../data/storage/default-data';
import type { Category } from '../../../data/models';
import { CategoryChips } from './category-chips';

function render(categories: Category[], selectedId: string | null = null) {
  const fixture = TestBed.createComponent(CategoryChips);
  fixture.componentRef.setInput('categories', categories);
  fixture.componentRef.setInput('selectedId', selectedId);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    el,
    chips: currentChips(el),
  };
}

function currentChips(el: HTMLElement) {
  return Array.from(
    el.querySelectorAll<HTMLButtonElement>('.category-chips__page:not([inert]) [role="radio"]'),
  );
}

describe('CategoryChips', () => {
  const all = createDefaultData().categories;
  const categories = [
    ...all,
    ...all.slice(0, 2).map((category, index) => ({ ...category, id: `extra-${index}` })),
  ];

  it('is a labelled radio group with Todas first and 5 chips per page', () => {
    const { el, chips } = render(categories);
    const group = el.querySelector('[role="radiogroup"]')!;
    expect(group.getAttribute('aria-label')).toBe('Categoría');
    expect(chips.length).toBe(5);
    expect(chips[0].getAttribute('aria-label')).toBe('Todas');
    expect(chips[1].getAttribute('aria-label')).toBe(categories[0].name);
  });

  it('shows only icons, with no visible name', () => {
    const { el, chips } = render(categories, categories[1].id);
    expect(chips.every((chip) => chip.textContent?.trim() === '')).toBe(true);
    expect(el.textContent?.trim()).toBe('');
  });

  it('has no arrows when everything fits in one page', () => {
    const { el } = render(categories.slice(0, 3));
    expect(el.querySelectorAll('button[dnButton]').length).toBe(0);
  });

  it('moves 5 by 5 with the arrows', () => {
    const { fixture, el } = render(categories);
    const [prev, next] = Array.from(el.querySelectorAll<HTMLButtonElement>('button[dnButton]'));
    expect(prev.disabled).toBe(true);
    next.click();
    fixture.detectChanges();
    const chips = currentChips(el);
    expect(chips.length).toBe(3);
    expect(chips[0].getAttribute('aria-label')).toBe(categories[4].name);
    expect(next.disabled).toBe(true);
    prev.click();
    fixture.detectChanges();
    expect(currentChips(el).length).toBe(5);
  });

  it('slides the track to the current page', () => {
    const { fixture, el } = render(categories);
    const track = el.querySelector<HTMLElement>('[role="radiogroup"]')!;
    expect(track.style.getPropertyValue('--category-chips-page')).toBe('0');
    el.querySelectorAll<HTMLButtonElement>('button[dnButton]')[1].click();
    fixture.detectChanges();
    expect(track.style.getPropertyValue('--category-chips-page')).toBe('1');
  });

  it('opens on the page of the selected category', () => {
    const { chips } = render(categories, categories[5].id);
    expect(chips.length).toBe(3);
    expect(chips[1].getAttribute('aria-checked')).toBe('true');
  });

  it('checks only Todas without a selection', () => {
    const { chips } = render(categories);
    expect(chips.map((chip) => chip.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
      'false',
      'false',
    ]);
  });

  it('marks archived categories in their accessible name', () => {
    const archived = { ...categories[0], archived: true };
    const { chips } = render([archived, categories[1]], archived.id);
    expect(chips[1].getAttribute('aria-label')).toContain('archivada');
    expect(chips[2].getAttribute('aria-label')).not.toContain('archivada');
  });

  it('emits the category id, or null for Todas', () => {
    const { fixture, chips } = render(categories, categories[0].id);
    const emitted: (string | null)[] = [];
    fixture.componentInstance.selected.subscribe((id) => emitted.push(id));
    chips[2].click();
    chips[0].click();
    expect(emitted).toEqual([categories[1].id, null]);
  });
});
