const GHOST_CLASS = 'dialog--ghost';
const GHOST_OUT_CLASS = 'dialog--ghost-out';

export function cloneAsGhost(element: HTMLDialogElement): HTMLDialogElement {
  const ghost = element.cloneNode(true) as HTMLDialogElement;
  ghost.removeAttribute('open');
  ghost.removeAttribute('aria-labelledby');
  ghost.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
  return ghost;
}

export function cssMilliseconds(value: string): number {
  const amount = parseFloat(value);
  if (Number.isNaN(amount)) {
    return 200;
  }
  return value.trim().endsWith('ms') ? amount : amount * 1000;
}

function dialogOpeningEasing(element: HTMLElement): string {
  return getComputedStyle(element).getPropertyValue('--dn-sys-easing-gentle').trim() || 'ease-out';
}

const MORPH_CLASS = 'dialog--morph';
const MORPH_FADE_SHARE = 0.25;

function removeGhost(ghost: HTMLDialogElement): void {
  if (ghost.open) {
    ghost.close();
  }
  ghost.remove();
}

export function showGhost(ghost: HTMLDialogElement): boolean {
  if (typeof ghost.showModal !== 'function') {
    return false;
  }
  ghost.classList.add(GHOST_CLASS);
  document.body.appendChild(ghost);
  ghost.showModal();
  ghost.setAttribute('inert', '');
  ghost.setAttribute('aria-hidden', 'true');
  void ghost.offsetWidth;
  return true;
}

export function fadeGhost(ghost: HTMLDialogElement, speed = 0.45): void {
  if (typeof ghost.animate === 'function') {
    const duration = cssMilliseconds(getComputedStyle(ghost).getPropertyValue('--dialog-duration'));
    const fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: duration * speed,
      easing: 'ease-out',
      fill: 'forwards',
    });
    void fade.finished.then(
      () => removeGhost(ghost),
      () => removeGhost(ghost),
    );
    return;
  }
  ghost.classList.add(GHOST_OUT_CLASS);
  const running =
    typeof ghost.getAnimations === 'function'
      ? ghost.getAnimations().map((animation) => animation.finished.catch(() => undefined))
      : [];
  if (running.length === 0) {
    removeGhost(ghost);
    return;
  }
  void Promise.all(running).then(() => removeGhost(ghost));
}

export function fadeGhostPanel(ghost: HTMLDialogElement): void {
  if (typeof ghost.animate !== 'function') {
    return;
  }
  const duration = cssMilliseconds(getComputedStyle(ghost).getPropertyValue('--dialog-duration'));
  ghost.dataset['panelFaded'] = 'true';
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: duration * MORPH_FADE_SHARE,
    easing: dialogOpeningEasing(ghost),
    fill: 'forwards',
  });
}

export function markMorph(element: HTMLDialogElement): void {
  element.classList.add(MORPH_CLASS);
}

export function morphInto(element: HTMLDialogElement, ghost: HTMLDialogElement): void {
  element.classList.remove(MORPH_CLASS);
  if (ghost.dataset['panelFaded']) {
    removeGhost(ghost);
    return;
  }
  if (ghost.open) {
    ghost.close();
  }
  if (showGhost(ghost)) {
    fadeGhost(ghost, MORPH_FADE_SHARE);
  }
}
