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

// Same curve the dialog uses when it opens from the pencil button.
function gentleEasing(element: HTMLElement): string {
  return getComputedStyle(element).getPropertyValue('--dn-sys-easing-gentle').trim() || 'ease-out';
}

const MORPH_CLASS = 'dialog--morph';
// Share of the dialog duration that the old dialog takes to fade out (1 = as long as a dialog takes to open).
const MORPH_FADE = 0.25;

function removeGhost(ghost: HTMLDialogElement): void {
  if (ghost.open) {
    ghost.close();
  }
  ghost.remove();
}

// Puts the copy of a dialog on screen, on top of everything else, without animating it yet.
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

// Fades a visible copy out and removes it.
export function fadeGhost(ghost: HTMLDialogElement, speed = 0.45): void {
  if (typeof ghost.animate === 'function') {
    // A transition can fail to start in the same frame the ghost is shown: animate it explicitly.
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

// Fades only the panel of a visible copy: the dark backdrop stays until the copy is removed.
export function fadeGhostPanel(ghost: HTMLDialogElement): void {
  if (typeof ghost.animate !== 'function') {
    return;
  }
  const duration = cssMilliseconds(getComputedStyle(ghost).getPropertyValue('--dialog-duration'));
  ghost.dataset['faded'] = 'true';
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: duration * MORPH_FADE,
    easing: gentleEasing(ghost),
    fill: 'forwards',
  });
}

export function playGhost(ghost: HTMLDialogElement): void {
  if (showGhost(ghost)) {
    fadeGhost(ghost, MORPH_FADE);
  }
}

export function isMorphing(element: HTMLDialogElement): boolean {
  return element.classList.contains(MORPH_CLASS);
}

export function markMorph(element: HTMLDialogElement): void {
  element.classList.add(MORPH_CLASS);
}

// The dialog that replaces another one appears at its own size right away, while the old one fades out
// on top of it at the same time. Nothing is resized.
export function morphInto(element: HTMLDialogElement, ghost: HTMLDialogElement): void {
  element.classList.remove(MORPH_CLASS);
  if (ghost.dataset['faded']) {
    // Its panel is already gone: only the backdrop is left to hand over.
    removeGhost(ghost);
    return;
  }
  if (ghost.open) {
    ghost.close();
  }
  if (showGhost(ghost)) {
    fadeGhost(ghost, MORPH_FADE);
  }
}
