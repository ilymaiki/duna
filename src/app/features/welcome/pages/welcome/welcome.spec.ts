import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { DataStore } from '../../../../data/data-store';
import { FirstGreeting } from '../../../../shared/first-greeting/first-greeting';
import { Welcome } from './welcome';

async function render(completeWelcome: (name: string) => Promise<boolean>) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: DataStore, useValue: { completeWelcome } }],
  });
  const router = TestBed.inject(Router);
  const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  const fixture = TestBed.createComponent(Welcome);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector<HTMLInputElement>('input')!;
  const button = el.querySelector<HTMLButtonElement>('button[type="submit"]')!;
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
  const skipButton = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
    (b) => b.textContent?.trim() === 'Saltar',
  )!;
  const skip = async () => {
    skipButton.click();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  return { el, fixture, button, skipButton, type, submit, skip, navigate };
}

describe('Welcome', () => {
  it('asks for an optional name and keeps Empezar disabled only while it is too long', async () => {
    const { el, button, type } = await render(vi.fn());
    expect(el.textContent).toContain('¿Cómo te llamas?');
    expect(button.disabled).toBe(false);
    type('   ');
    expect(button.disabled).toBe(false);
    type('a'.repeat(31));
    expect(button.disabled).toBe(true);
    type('Ana');
    expect(button.disabled).toBe(false);
  });

  it('saves the name and goes to Inicio', async () => {
    const completeWelcome = vi.fn().mockResolvedValue(true);
    const { type, submit, navigate } = await render(completeWelcome);
    type('Ana');
    await submit();
    expect(completeWelcome).toHaveBeenCalledWith('Ana');
    expect(navigate).toHaveBeenCalledWith('/', { replaceUrl: true });
  });

  it('marks the first greeting only when the welcome is completed', async () => {
    const failing = await render(vi.fn().mockRejectedValue(new Error('disk full')));
    failing.type('Ana');
    await failing.submit();
    expect(TestBed.inject(FirstGreeting).take()).toBe(false);
    TestBed.resetTestingModule();
    const ok = await render(vi.fn().mockResolvedValue(true));
    ok.type('Ana');
    await ok.submit();
    expect(TestBed.inject(FirstGreeting).take()).toBe(true);
  });

  it('shows an error and stays when saving fails', async () => {
    const completeWelcome = vi.fn().mockRejectedValue(new Error('disk full'));
    const { el, type, submit, navigate } = await render(completeWelcome);
    type('Ana');
    await submit();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('shows the short tagline and the optional hint', async () => {
    const { el } = await render(vi.fn());
    expect(el.querySelector('.c-message')?.textContent?.trim()).toBe(
      'Tus gastos del mes, bajo control.',
    );
    expect(el.textContent).toContain('Opcional. DUNA lo usará para saludarte.');
  });

  it('starts without a name when the field is empty', async () => {
    const completeWelcome = vi.fn().mockResolvedValue(true);
    const { button, submit, navigate } = await render(completeWelcome);
    expect(button.disabled).toBe(false);
    await submit();
    expect(completeWelcome).toHaveBeenCalledTimes(1);
    expect(completeWelcome).toHaveBeenCalledWith('');
    expect(navigate).toHaveBeenCalledWith('/', { replaceUrl: true });
  });

  it('has a Saltar button that is not the submit one', async () => {
    const { skipButton } = await render(vi.fn());
    expect(skipButton).toBeTruthy();
    expect(skipButton.type).toBe('button');
    expect(skipButton.disabled).toBe(false);
    expect(skipButton.classList.contains('button--text')).toBe(true);
  });

  it('skips without a name even if something is typed', async () => {
    const completeWelcome = vi.fn().mockResolvedValue(true);
    const { type, skip, navigate } = await render(completeWelcome);
    type('Ana');
    await skip();
    expect(completeWelcome).toHaveBeenCalledTimes(1);
    expect(completeWelcome).toHaveBeenCalledWith('');
    expect(navigate).toHaveBeenCalledWith('/', { replaceUrl: true });
  });

  it('skips even with a name that is too long', async () => {
    const completeWelcome = vi.fn().mockResolvedValue(true);
    const { type, skip, skipButton } = await render(completeWelcome);
    type('a'.repeat(31));
    expect(skipButton.disabled).toBe(false);
    await skip();
    expect(completeWelcome).toHaveBeenCalledWith('');
  });

  it('disables both buttons while saving and saves only once', async () => {
    let finish!: (ok: boolean) => void;
    const completeWelcome = vi.fn(() => new Promise<boolean>((resolve) => (finish = resolve)));
    const { fixture, button, skipButton, type, navigate } = await render(completeWelcome);
    type('Ana');
    skipButton.click();
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    expect(skipButton.disabled).toBe(true);
    skipButton.click();
    fixture.nativeElement
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    expect(completeWelcome).toHaveBeenCalledTimes(1);

    finish(true);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(button.disabled).toBe(false);
    expect(skipButton.disabled).toBe(false);
  });

  it('stays without an error when the store refuses', async () => {
    const completeWelcome = vi.fn().mockResolvedValue(false);
    const { el, skip, navigate } = await render(completeWelcome);
    await skip();
    expect(navigate).not.toHaveBeenCalled();
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('shows an error and stays when skipping fails', async () => {
    const completeWelcome = vi.fn().mockRejectedValue(new Error('disk full'));
    const { el, skip, navigate, skipButton } = await render(completeWelcome);
    await skip();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No se ha podido guardar');
    expect(navigate).not.toHaveBeenCalled();
    expect(skipButton.disabled).toBe(false);
  });
});
