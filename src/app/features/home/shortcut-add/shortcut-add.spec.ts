import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { createDefaultData } from '../../../data/storage/default-data';
import { ShortcutAdd } from './shortcut-add';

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

function render(): { el: HTMLElement; fixture: ComponentFixture<ShortcutAdd> } {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(ShortcutAdd);
  fixture.componentRef.setInput('open', true);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, fixture };
}

describe('ShortcutAdd', () => {
  const categories = createDefaultData().categories;

  function longPress(option: HTMLElement): void {
    option.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(500);
    option.dispatchEvent(new Event('pointerup'));
    option.click();
  }

  it('keeps several options selected after a long press and adds them together', () => {
    vi.useFakeTimers();
    try {
      const { el, fixture } = render();
      fixture.componentRef.setInput('options', categories.slice(0, 3));
      fixture.detectChanges();
      const single: string[] = [];
      const many: string[][] = [];
      fixture.componentInstance.add.subscribe((id) => single.push(id));
      fixture.componentInstance.addMany.subscribe((ids) => many.push(ids));
      const options = () =>
        Array.from(el.querySelectorAll<HTMLButtonElement>('.shortcut-add__option'));
      longPress(options()[0]);
      fixture.detectChanges();
      options()[2].click();
      fixture.detectChanges();
      expect(single).toEqual([]);
      expect(options()[0].getAttribute('aria-pressed')).toBe('true');
      expect(options()[1].getAttribute('aria-pressed')).toBe('false');
      const confirm = el.querySelector<HTMLButtonElement>('.shortcut-add__actions button')!;
      expect(confirm.textContent?.trim()).toBe('Añadir (2)');
      confirm.click();
      expect(many).toEqual([[categories[0].id, categories[2].id]]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('leaves the selection when the last option is unselected', () => {
    vi.useFakeTimers();
    try {
      const { el, fixture } = render();
      fixture.componentRef.setInput('options', categories.slice(0, 2));
      fixture.detectChanges();
      const option = el.querySelector<HTMLButtonElement>('.shortcut-add__option')!;
      longPress(option);
      fixture.detectChanges();
      option.click();
      fixture.detectChanges();
      expect(el.querySelector('.shortcut-add__actions--hidden')).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows the options five at a time and moves between pages with the arrows', () => {
    const { el, fixture } = render();
    const many = Array.from({ length: 7 }, (_, index) => ({
      ...categories[0],
      id: `extra-${index}`,
      name: `Extra ${index}`,
    }));
    fixture.componentRef.setInput('options', many);
    fixture.detectChanges();
    const names = () =>
      Array.from(el.querySelectorAll('.shortcut-add__name')).map((name) =>
        name.textContent?.trim(),
      );
    const arrows = () =>
      Array.from(el.querySelectorAll<HTMLButtonElement>('.shortcut-add__pager button'));
    expect(names()).toHaveLength(5);
    expect(arrows()[0].disabled).toBe(true);
    arrows()[1].click();
    fixture.detectChanges();
    expect(names()).toEqual(['Extra 5', 'Extra 6']);
    expect(arrows()[1].disabled).toBe(true);
    arrows()[0].click();
    fixture.detectChanges();
    expect(names()[0]).toBe('Extra 0');
  });

  it('does not show the arrows with five options or fewer', () => {
    const { el, fixture } = render();
    fixture.componentRef.setInput('options', categories.slice(0, 5));
    fixture.detectChanges();
    expect(el.querySelector('.shortcut-add__pager')).toBeNull();
  });

  it('does not select more options than free slots', () => {
    vi.useFakeTimers();
    try {
      const { el, fixture } = render();
      fixture.componentRef.setInput('options', categories.slice(0, 3));
      fixture.componentRef.setInput('slots', 2);
      fixture.detectChanges();
      const options = () =>
        Array.from(el.querySelectorAll<HTMLButtonElement>('.shortcut-add__option'));
      longPress(options()[0]);
      fixture.detectChanges();
      options()[1].click();
      options()[2].click();
      fixture.detectChanges();
      expect(el.querySelector('.shortcut-add__actions button')?.textContent?.trim()).toBe(
        'Añadir (2)',
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens the dialog with its title, search field and create link', () => {
    const { el } = render();
    const dialog = el.querySelector('dialog[open]')!;
    expect(dialog.querySelector('h2')?.textContent).toBe('Añadir fijada');
    expect(dialog.querySelector('input[type="search"]')?.getAttribute('placeholder')).toBe(
      'Buscar categoría',
    );
    expect(dialog.querySelector('a.shortcut-add__link')?.textContent?.trim()).toBe('Créala');
  });

  it('lists the options with their icon and name', () => {
    const { el, fixture } = render();
    fixture.componentRef.setInput('options', categories.slice(0, 2));
    fixture.detectChanges();
    const options = Array.from(el.querySelectorAll<HTMLButtonElement>('.shortcut-add__option'));
    expect(options.map((option) => option.textContent?.trim())).toEqual(['Piso', 'Supermercado']);
    const icon = options[1].querySelector<HTMLElement>('.shortcut-add__icon')!;
    expect(icon.querySelector('dn-icon')).not.toBeNull();
    expect(icon.getAttribute('style')).toContain('--dn-sys-color-category-2');
  });

  it('emits the category id when an option is clicked', () => {
    const { el, fixture } = render();
    fixture.componentRef.setInput('options', [categories[0]]);
    fixture.detectChanges();
    const added: string[] = [];
    fixture.componentInstance.add.subscribe((id) => added.push(id));
    el.querySelector<HTMLButtonElement>('.shortcut-add__option')!.click();
    expect(added).toEqual([categories[0].id]);
  });

  it('emits the typed query', () => {
    const { el, fixture } = render();
    const queries: string[] = [];
    fixture.componentInstance.queryChange.subscribe((value) => queries.push(value));
    const input = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'ocio';
    input.dispatchEvent(new Event('input'));
    expect(queries).toEqual(['ocio']);
  });

  it('shows no categories without a query and no results with one', () => {
    const { el, fixture } = render();
    expect(el.querySelector('.shortcut-add__empty')?.textContent?.trim()).toBe('No hay categorías');
    fixture.componentRef.setInput('query', 'ocio');
    fixture.detectChanges();
    expect(el.querySelector('.shortcut-add__empty')?.textContent?.trim()).toBe('No hay resultados');
  });

  it('links to create a category with the trimmed query only when there is one', () => {
    const { el, fixture } = render();
    const link = el.querySelector<HTMLAnchorElement>('.shortcut-add__link')!;
    expect(link.getAttribute('href')).toBe('/categories/new?from=home');
    fixture.componentRef.setInput('query', '  ocio  ');
    fixture.detectChanges();
    expect(link.getAttribute('href')).toBe('/categories/new?from=home&name=ocio');
    fixture.componentRef.setInput('query', '   ');
    fixture.detectChanges();
    expect(link.getAttribute('href')).toBe('/categories/new?from=home');
  });

  it('shows the save error only when failed', () => {
    const { el, fixture } = render();
    expect(el.querySelector('[role="alert"]')).toBeNull();
    fixture.componentRef.setInput('failed', true);
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
  });

  it('disables the options while saving', () => {
    const { el, fixture } = render();
    fixture.componentRef.setInput('options', [categories[0]]);
    fixture.componentRef.setInput('saving', true);
    fixture.detectChanges();
    expect(el.querySelector<HTMLButtonElement>('.shortcut-add__option')?.disabled).toBe(true);
  });

  it('forwards the dialog close event', () => {
    const { el, fixture } = render();
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    const event = new Event('cancel', { cancelable: true });
    el.querySelector('dialog')!.dispatchEvent(event);
    expect(closed).toBe(1);
  });
});
