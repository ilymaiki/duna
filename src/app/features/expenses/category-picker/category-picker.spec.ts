import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Category } from '../../../data/models';
import { createDefaultData } from '../../../data/storage/default-data';
import { CategoryPicker } from './category-picker';

const proto = HTMLDialogElement.prototype;
const original = { showModal: proto.showModal, close: proto.close };

beforeEach(() => {
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

afterEach(() => {
  proto.showModal = original.showModal;
  proto.close = original.close;
});

function many(count: number): Category[] {
  const base = createDefaultData().categories[0];
  return Array.from({ length: count }, (_, index) => ({
    ...base,
    id: `c${index}`,
    name: `Cat ${index}`,
  }));
}

function render(options: Category[], selectedId: string | null = null) {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture: ComponentFixture<CategoryPicker> = TestBed.createComponent(CategoryPicker);
  fixture.componentRef.setInput('open', true);
  fixture.componentRef.setInput('options', options);
  fixture.componentRef.setInput('selectedId', selectedId);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const names = () =>
    Array.from(
      el.querySelectorAll('.category-picker__options:not([inert]) .category-picker__name'),
    ).map((n) => n.textContent?.trim());
  return { el, fixture, names };
}

describe('CategoryPicker', () => {
  it('paginates by 5 and shows the pager only when needed', () => {
    const small = render(many(5));
    expect(small.el.querySelector('.category-picker__pager')).toBeNull();
    TestBed.resetTestingModule();
    const { el, fixture, names } = render(many(7));
    expect(names()).toEqual(['Cat 0', 'Cat 1', 'Cat 2', 'Cat 3', 'Cat 4']);
    expect(el.querySelector('.category-picker__page')?.textContent?.trim()).toBe('1 / 2');
    el.querySelector<HTMLButtonElement>('button[aria-label="Siguientes"]')!.click();
    fixture.detectChanges();
    expect(names()).toEqual(['Cat 5', 'Cat 6']);
    expect(el.querySelector('.category-picker__page')?.textContent?.trim()).toBe('2 / 2');
  });

  it('filters by name ignoring case and accents, and goes back to the first page', () => {
    const options = many(7);
    options[6].name = 'Educación';
    const { el, fixture, names } = render(options);
    el.querySelector<HTMLButtonElement>('button[aria-label="Siguientes"]')!.click();
    fixture.detectChanges();
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'EDUCACION';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(names()).toEqual(['Educación']);
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('.category-picker__empty')?.textContent?.trim()).toBe(
      'No hay resultados',
    );
  });

  it('says there are no categories when the list is empty', () => {
    const { el } = render([]);
    expect(el.querySelector('.category-picker__empty')?.textContent?.trim()).toBe(
      'No hay categorías',
    );
  });

  it('marks the selected category and emits its id when chosen', () => {
    const { el, fixture } = render(many(3), 'c1');
    const chosen: string[] = [];
    fixture.componentInstance.chosen.subscribe((id) => chosen.push(id));
    const options = el.querySelectorAll<HTMLButtonElement>('.category-picker__option');
    expect(options[1].getAttribute('aria-current')).toBe('true');
    expect(options[0].getAttribute('aria-current')).toBeNull();
    options[2].click();
    expect(chosen).toEqual(['c2']);
  });

  it('labels archived categories as Archivada', () => {
    const options = many(2);
    options[1].archived = true;
    const { el } = render(options, 'c1');
    const tags = Array.from(el.querySelectorAll('.category-picker__tag')).map((t) =>
      t.textContent?.trim(),
    );
    expect(tags).toEqual(['Archivada']);
  });

  it('emits closed with the close button', () => {
    const { el, fixture } = render(many(2));
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar"]')!.click();
    return fixture.whenStable().then(() => expect(closed).toBe(1));
  });
});
