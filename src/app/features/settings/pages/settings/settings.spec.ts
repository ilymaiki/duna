import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DataStore } from '../../../../data/data-store';
import { createDefaultData } from '../../../../data/storage/default-data';
import type { AppData, Currency, Theme } from '../../../../data/models';
import { Icon } from '../../../../shared/icon/icon';
import { ReduceMotion } from '../../../../shared/reduce-motion/reduce-motion';
import { isEraseConfirmed } from '../../components/erase-data-dialog/erase-data-dialog';
import { Settings } from './settings';

interface RenderOptions {
  reduceMotion?: boolean;
  system?: boolean;
  setReduceMotion?: (value: boolean) => Promise<boolean>;
  theme?: Theme;
  setTheme?: (value: Theme) => Promise<boolean>;
  currency?: Currency;
  setCurrency?: (value: Currency) => Promise<boolean>;
}

function render(setName: (name: string) => Promise<boolean>, options: RenderOptions = {}) {
  const initial = createDefaultData();
  initial.settings.name = 'Ana';
  initial.settings.reduceMotion = options.reduceMotion ?? false;
  initial.settings.theme = options.theme ?? 'system';
  initial.settings.currency = options.currency ?? 'EUR';
  const data = signal<AppData | null>(initial);
  const setReduceMotion = options.setReduceMotion ?? (async () => true);
  const store = {
    status: signal('ready'),
    data,
    setName: vi.fn(async (name: string) => {
      const ok = await setName(name);
      data.update((d) => (d === null ? d : { ...d, settings: { ...d.settings, name } }));
      return ok;
    }),
    setTheme: vi.fn(async (value: Theme) => {
      const ok = await (options.setTheme ?? (async () => true))(value);
      data.update((d) => (d === null ? d : { ...d, settings: { ...d.settings, theme: value } }));
      return ok;
    }),
    setCurrency: vi.fn(async (value: Currency) => {
      const ok = await (options.setCurrency ?? (async () => true))(value);
      data.update((d) => (d === null ? d : { ...d, settings: { ...d.settings, currency: value } }));
      return ok;
    }),
    deleteAllExpenses: vi.fn(async () => true),
    resetAll: vi.fn(async () => true),
    setReduceMotion: vi.fn(async (value: boolean) => {
      const ok = await setReduceMotion(value);
      data.update((d) =>
        d === null ? d : { ...d, settings: { ...d.settings, reduceMotion: value } },
      );
      return ok;
    }),
  };
  const system = signal(options.system ?? false);
  const setting = computed(() => data()?.settings.reduceMotion ?? false);
  const motion = { system, setting, active: computed(() => system() || setting()) };
  TestBed.configureTestingModule({
    providers: [
      { provide: DataStore, useValue: store },
      { provide: ReduceMotion, useValue: motion },
    ],
  });
  const fixture = TestBed.createComponent(Settings);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector<HTMLInputElement>('#settings-name')!;
  const button = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const motionSwitch = el.querySelector<HTMLInputElement>('#settings-reduce-motion')!;
  const type = (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const toggleMotion = async () => {
    motionSwitch.click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  };
  return { el, fixture, input, button, type, submit, store, motionSwitch, toggleMotion };
}

describe('Settings', () => {
  it('has the profile, preferences and backup sections', () => {
    const { el } = render(vi.fn());
    const headings = Array.from(el.querySelectorAll('h2')).map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Perfil', 'Preferencias', 'Avanzado', 'Acerca de']);
    expect(el.textContent).toContain('Euro (€)');
    expect(el.textContent).toContain('Idioma');
    expect(el.textContent).toContain('Español');
    expect(el.querySelectorAll('.c-tag').length).toBe(3);
  });

  it('shows the saved name and only enables Guardar for a new valid one, empty included', () => {
    const { input, button, type } = render(vi.fn());
    expect(input.value).toBe('Ana');
    expect(button.disabled).toBe(true);
    type('  Ana ');
    expect(button.disabled).toBe(true);
    type('a'.repeat(31));
    expect(button.disabled).toBe(true);
    type('');
    expect(button.disabled).toBe(false);
    type('Lucía');
    expect(button.disabled).toBe(false);
  });

  it('saves the new name and says so', async () => {
    const { el, type, submit, store } = render(vi.fn().mockResolvedValue(true));
    type('Lucía');
    await submit();
    expect(store.setName).toHaveBeenCalledWith('Lucía');
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Guardado');
  });

  it('removes the saved name when the field is emptied and saved', async () => {
    const { input, button, type, submit, store } = render(vi.fn().mockResolvedValue(true));
    type('');
    expect(button.disabled).toBe(false);
    await submit();
    expect(store.setName).toHaveBeenCalledTimes(1);
    expect(store.setName).toHaveBeenCalledWith('');
    expect(input.value).toBe('');
    expect(button.disabled).toBe(true);
  });

  it('clears and saves the name in one tap with Borrar nombre', async () => {
    const { el, input, fixture, store } = render(vi.fn().mockResolvedValue(true));
    const clear = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Borrar nombre'),
    )!;
    clear.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(store.setName).toHaveBeenCalledWith('');
    expect(input.value).toBe('');
    expect(el.textContent).not.toContain('Borrar nombre');
  });

  it('says it could not save when writing fails', async () => {
    const { el, type, submit } = render(vi.fn().mockRejectedValue(new Error('disk full')));
    type('Lucía');
    await submit();
    expect(el.querySelector('[role="status"]')?.textContent).toContain('No se ha podido guardar');
  });

  describe('Borrar datos', () => {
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

    function eraseButton(el: HTMLElement, row: string): HTMLButtonElement {
      const name = Array.from(el.querySelectorAll('.c-row .c-row__body')).find(
        (n) => n.textContent?.trim() === row,
      )!;
      return name.parentElement!.querySelector('button')!;
    }
    async function open(r: ReturnType<typeof render>, option: string) {
      eraseButton(r.el, 'Borrar datos').click();
      r.fixture.detectChanges();
      const choice = Array.from(
        r.el.querySelectorAll<HTMLButtonElement>('.erase-data__option'),
      ).find((b) => b.querySelector('.erase-data__option-name')?.textContent?.trim() === option)!;
      choice.click();
      r.fixture.detectChanges();
    }
    function word(el: HTMLElement) {
      return el.querySelector<HTMLInputElement>('#settings-erase-word')!;
    }
    function confirm(el: HTMLElement) {
      return el.querySelector<HTMLButtonElement>('button[form="settings-erase-form"]')!;
    }
    async function write(r: ReturnType<typeof render>, text: string) {
      word(r.el).value = text;
      word(r.el).dispatchEvent(new Event('input'));
      r.fixture.detectChanges();
    }

    it('accepts the word in any case and ignores spaces', () => {
      expect(isEraseConfirmed('BORRAR')).toBe(true);
      expect(isEraseConfirmed(' borrar ')).toBe(true);
      expect(isEraseConfirmed('borra')).toBe(false);
      expect(isEraseConfirmed('')).toBe(false);
    });

    it('has a single row that shows both options with their description, and can go back', () => {
      const r = render(vi.fn());
      const rows = Array.from(r.el.querySelectorAll('.c-row .c-row__body')).map((n) =>
        n.textContent?.trim(),
      );
      expect(rows).toContain('Borrar datos');
      expect(rows).not.toContain('Borrar gastos');
      eraseButton(r.el, 'Borrar datos').click();
      r.fixture.detectChanges();
      const options = Array.from(r.el.querySelectorAll('.erase-data__option'));
      expect(
        options.map((o) => o.querySelector('.erase-data__option-name')?.textContent?.trim()),
      ).toEqual(['Borrar gastos', 'Borrar todo']);
      expect(options[0].textContent).toContain('Se quedan tus categorías');
      expect(r.el.querySelector('#settings-erase-word')).toBeNull();
      (options[1] as HTMLButtonElement).click();
      r.fixture.detectChanges();
      expect(r.el.querySelector('#settings-erase-word')).not.toBeNull();
      const back = Array.from(r.el.querySelectorAll<HTMLButtonElement>('dn-dialog button')).find(
        (b) => b.textContent?.trim() === 'Atrás',
      )!;
      back.click();
      r.fixture.detectChanges();
      expect(r.el.querySelectorAll('.erase-data__option').length).toBe(2);
    });

    it('does nothing until the dialog is confirmed with the word', async () => {
      const r = render(vi.fn());
      expect(r.el.querySelector('#settings-erase-word')).toBeNull();
      await open(r, 'Borrar gastos');
      expect(confirm(r.el).disabled).toBe(true);
      await write(r, 'BORRA');
      expect(confirm(r.el).disabled).toBe(true);
      expect(r.store.deleteAllExpenses).not.toHaveBeenCalled();
    });

    it('deletes only the expenses with the softer option', async () => {
      const r = render(vi.fn());
      await open(r, 'Borrar gastos');
      await write(r, 'BORRAR');
      expect(confirm(r.el).disabled).toBe(false);
      r.el
        .querySelector('#settings-erase-form')!
        .dispatchEvent(new Event('submit', { cancelable: true }));
      await r.fixture.whenStable();
      r.fixture.detectChanges();
      expect(r.store.deleteAllExpenses).toHaveBeenCalledTimes(1);
      expect(r.store.resetAll).not.toHaveBeenCalled();
      expect(r.el.querySelector('#settings-erase-word')).toBeNull();
      expect(r.el.textContent).toContain('Gastos borrados');
    });

    it('resets everything with the harder option', async () => {
      const r = render(vi.fn());
      await open(r, 'Borrar todo');
      await write(r, 'borrar');
      r.el
        .querySelector('#settings-erase-form')!
        .dispatchEvent(new Event('submit', { cancelable: true }));
      await r.fixture.whenStable();
      expect(r.store.resetAll).toHaveBeenCalledTimes(1);
      expect(r.store.deleteAllExpenses).not.toHaveBeenCalled();
    });
  });

  describe('Tono de la aplicación', () => {
    function trigger(el: HTMLElement): HTMLButtonElement {
      return el.querySelector<HTMLButtonElement>(
        'dn-select[labelledby="settings-theme-label"] .select__trigger',
      )!;
    }
    async function choose(r: ReturnType<typeof render>, label: string) {
      trigger(r.el).click();
      r.fixture.detectChanges();
      const option = Array.from(r.el.querySelectorAll<HTMLElement>('[role="option"]')).find(
        (o) => o.textContent?.trim() === label,
      )!;
      option.click();
      await r.fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
      r.fixture.detectChanges();
    }

    it('is a labelled app dropdown, not a native select', () => {
      const r = render(vi.fn(), { theme: 'dark' });
      expect(r.el.querySelector('select')).toBeNull();
      expect(r.el.querySelector('#settings-theme-label')?.textContent?.trim()).toBe(
        'Tono de la aplicación',
      );
      expect(trigger(r.el).textContent?.trim()).toBe('Oscuro');
      expect(trigger(r.el).getAttribute('aria-labelledby')).toContain('settings-theme-label');
    });

    it('lists light, dark and system when opened, with the saved one selected', () => {
      const r = render(vi.fn(), { theme: 'light' });
      trigger(r.el).click();
      r.fixture.detectChanges();
      const options = Array.from(r.el.querySelectorAll<HTMLElement>('[role="option"]'));
      expect(options.map((o) => o.textContent?.trim())).toEqual(['Claro', 'Oscuro', 'Sistema']);
      expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual([
        'true',
        'false',
        'false',
      ]);
    });

    it('shows the system tone by default', () => {
      expect(trigger(render(vi.fn()).el).textContent?.trim()).toBe('Sistema');
    });

    it('saves the chosen tone', async () => {
      const r = render(vi.fn());
      await choose(r, 'Claro');
      expect(r.store.setTheme).toHaveBeenCalledWith('light');
      expect(trigger(r.el).textContent?.trim()).toBe('Claro');
      expect(r.el.textContent).not.toContain('No se ha podido guardar');
    });

    it('says it could not save and keeps the saved tone when writing fails', async () => {
      const r = render(vi.fn(), {
        theme: 'light',
        setTheme: vi.fn().mockRejectedValue(new Error('disk full')),
      });
      await choose(r, 'Oscuro');
      expect(r.el.textContent).toContain('No se ha podido guardar');
    });
  });

  describe('Moneda', () => {
    function trigger(el: HTMLElement): HTMLButtonElement {
      return el.querySelector<HTMLButtonElement>(
        'dn-select[labelledby="settings-currency-label"] .select__trigger',
      )!;
    }
    async function choose(r: ReturnType<typeof render>, label: string) {
      trigger(r.el).click();
      r.fixture.detectChanges();
      const option = Array.from(r.el.querySelectorAll<HTMLElement>('[role="option"]')).find(
        (o) => o.textContent?.trim() === label,
      )!;
      option.click();
      await r.fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
      r.fixture.detectChanges();
    }

    it('is a labelled dropdown showing the saved currency, without the coming-soon badge', () => {
      const r = render(vi.fn(), { currency: 'USD' });
      expect(r.el.querySelector('#settings-currency-label')?.textContent?.trim()).toBe('Moneda');
      expect(trigger(r.el).textContent?.trim()).toBe('Dólar ($)');
      expect(trigger(r.el).getAttribute('aria-labelledby')).toContain('settings-currency-label');
      expect(r.el.querySelectorAll('.c-tag').length).toBe(3);
    });

    it('lists euro, dollar and pound with the saved one selected', () => {
      const r = render(vi.fn());
      trigger(r.el).click();
      r.fixture.detectChanges();
      const options = Array.from(r.el.querySelectorAll<HTMLElement>('[role="option"]'));
      expect(options.map((o) => o.textContent?.trim())).toEqual([
        'Euro (€)',
        'Dólar ($)',
        'Libra (£)',
      ]);
      expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual([
        'true',
        'false',
        'false',
      ]);
    });

    it('saves the chosen currency', async () => {
      const r = render(vi.fn());
      await choose(r, 'Libra (£)');
      expect(r.store.setCurrency).toHaveBeenCalledWith('GBP');
      expect(trigger(r.el).textContent?.trim()).toBe('Libra (£)');
      expect(r.el.textContent).not.toContain('No se ha podido guardar');
    });

    it('says it could not save when writing fails', async () => {
      const r = render(vi.fn(), {
        setCurrency: vi.fn().mockRejectedValue(new Error('disk full')),
      });
      await choose(r, 'Dólar ($)');
      expect(r.el.textContent).toContain('No se ha podido guardar');
    });
  });

  describe('Reducir animaciones', () => {
    it('is a labelled switch that shows the saved value', () => {
      const off = render(vi.fn());
      expect(off.motionSwitch.getAttribute('role')).toBe('switch');
      expect(off.motionSwitch.type).toBe('checkbox');
      expect(off.el.querySelector('label[for="settings-reduce-motion"]')?.textContent?.trim()).toBe(
        'Reducir animaciones',
      );
      expect(off.motionSwitch.checked).toBe(false);
      expect(off.motionSwitch.disabled).toBe(false);
      expect(off.motionSwitch.hasAttribute('aria-describedby')).toBe(false);
      expect(off.el.textContent).not.toContain('Desactivada por el dispositivo');
      TestBed.resetTestingModule();

      const on = render(vi.fn(), { reduceMotion: true });
      expect(on.motionSwitch.checked).toBe(true);
      expect(on.motionSwitch.disabled).toBe(false);
    });

    it('keeps the move of the switch when turning it on', () => {
      const { motionSwitch } = render(vi.fn());
      expect(motionSwitch.classList).toContain('switch');
      expect(motionSwitch.classList).toContain('switch--kept-on');
    });

    it('saves the new value when switched', async () => {
      const { motionSwitch, toggleMotion, store, el } = render(vi.fn());
      await toggleMotion();
      expect(store.setReduceMotion).toHaveBeenCalledTimes(1);
      expect(store.setReduceMotion).toHaveBeenCalledWith(true);
      expect(motionSwitch.checked).toBe(true);
      expect(el.textContent).not.toContain('No se ha podido guardar');

      await toggleMotion();
      expect(store.setReduceMotion).toHaveBeenLastCalledWith(false);
      expect(motionSwitch.checked).toBe(false);
    });

    it('says it could not save and goes back to the saved value when writing fails', async () => {
      const { motionSwitch, toggleMotion, store, el } = render(vi.fn(), {
        setReduceMotion: vi.fn().mockRejectedValue(new Error('disk full')),
      });
      await toggleMotion();
      expect(store.setReduceMotion).toHaveBeenCalledWith(true);
      expect(el.textContent).toContain('No se ha podido guardar');
      expect(motionSwitch.checked).toBe(false);
    });

    it('is locked on by the phone, with a note, and saves nothing', async () => {
      const { motionSwitch, toggleMotion, store, el } = render(vi.fn(), { system: true });
      expect(motionSwitch.disabled).toBe(true);
      expect(motionSwitch.checked).toBe(true);
      const noteId = motionSwitch.getAttribute('aria-describedby');
      expect(noteId).toBeTruthy();
      const note = el.querySelector(`#${noteId}`);
      expect(note?.textContent?.trim()).toBe('Desactivada por el dispositivo');

      await toggleMotion();
      expect(store.setReduceMotion).not.toHaveBeenCalled();
      expect(motionSwitch.checked).toBe(true);
    });
  });

  it('links to the repo, the GitHub and the X in the author links, in a new tab', () => {
    const { el } = render(vi.fn());
    const footer = el.querySelector('.author-links')!;
    expect(footer.textContent?.trim()).toBe('');
    const links = Array.from(footer.querySelectorAll('a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://github.com/ilymaiki/duna',
      'https://github.com/ilymaiki',
      'https://x.com/ilymaiki',
    ]);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.getAttribute('aria-label')).toBeTruthy();
    }
  });

  it('shows one icon per author link: the logo, GitHub and X', () => {
    const { fixture } = render(vi.fn());
    const footer = fixture.debugElement.query(By.css('.author-links'));
    const links = footer.queryAll(By.css('a'));
    expect(links.length).toBe(3);
    const icons = links.map((link) => {
      const found = link.queryAll(By.directive(Icon));
      expect(found.length).toBe(1);
      return (found[0].componentInstance as Icon).name();
    });
    expect(icons).toEqual(['logo', 'github', 'x']);
    const labels = links.map((link) => link.nativeElement.getAttribute('aria-label') as string);
    expect(new Set(labels).size).toBe(3);
  });
});
